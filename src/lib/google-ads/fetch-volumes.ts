import { db } from '../db/client'
import { suggestions, suggestionSnapshots } from '../db/schema'
import { eq, and, isNull } from 'drizzle-orm'
import { googleAdsRequest } from './client'

const BATCH_SIZE = 20
const THROTTLE_MS = 2000
const MAX_KEYWORDS = 2000

const LANGUAGE_CONSTANTS: Record<string, string> = {
  he: 'languageConstants/1027',
  en: 'languageConstants/1000',
  ar: 'languageConstants/1019',
}

const GEO_TARGETS: Record<string, string[]> = {
  he: ['geoTargetConstants/2376'], // Israel
  ar: ['geoTargetConstants/2376'], // Israel
  // en: omitted → worldwide (no geo filter)
}

interface HistoricalMetricsResult {
  text?: string
  keywordMetrics?: {
    avgMonthlySearches?: string
    competition?: string
  }
}

interface HistoricalMetricsResponse {
  results?: HistoricalMetricsResult[]
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function requestWithRetry(
  endpoint: string,
  body: Record<string, unknown>,
  maxRetries = 3
): Promise<unknown> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await googleAdsRequest(endpoint, body)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (message.includes('429') && attempt < maxRetries - 1) {
        const waitMs = 30000 * (attempt + 1)
        console.log(`  Rate limited, waiting ${waitMs / 1000}s before retry...`)
        await delay(waitMs)
        continue
      }
      throw error
    }
  }
  throw new Error('Max retries exceeded')
}

export async function fetchAndUpdateVolumes() {
  // Get keywords that have snapshots without volume data
  const keywordsToUpdate = await db
    .select({
      suggestionId: suggestions.id,
      keywordText: suggestions.keywordText,
      language: suggestions.language,
    })
    .from(suggestions)
    .innerJoin(
      suggestionSnapshots,
      eq(suggestionSnapshots.suggestionId, suggestions.id)
    )
    .where(isNull(suggestionSnapshots.searchVolume))
    .groupBy(suggestions.id, suggestions.keywordText, suggestions.language)
    .limit(MAX_KEYWORDS)

  if (keywordsToUpdate.length === 0) {
    console.log('No keywords need volume data.')
    return { updated: 0 }
  }

  console.log(`Found ${keywordsToUpdate.length} keywords without volume data.`)

  // Group by language for correct language constant
  const byLanguage = new Map<string, typeof keywordsToUpdate>()
  for (const kw of keywordsToUpdate) {
    const list = byLanguage.get(kw.language) ?? []
    list.push(kw)
    byLanguage.set(kw.language, list)
  }

  let totalUpdated = 0

  for (const [language, keywords] of byLanguage) {
    const languageConstant = LANGUAGE_CONSTANTS[language] ?? 'languageConstants/1000'
    console.log(`\nProcessing ${keywords.length} keywords for language: ${language} (${languageConstant})`)

    const totalBatches = Math.ceil(keywords.length / BATCH_SIZE)

    for (let i = 0; i < keywords.length; i += BATCH_SIZE) {
      const batch = keywords.slice(i, i + BATCH_SIZE)
      const keywordTexts = batch.map((kw) => kw.keywordText)
      const batchNum = Math.floor(i / BATCH_SIZE) + 1

      try {
        const customerId = process.env.GOOGLE_ADS_CUSTOMER_ID!
        const response = (await requestWithRetry(
          `customers/${customerId}:generateKeywordHistoricalMetrics`,
          {
            keywords: keywordTexts,
            language: languageConstant,
            ...(GEO_TARGETS[language]
              ? { geoTargetConstants: GEO_TARGETS[language] }
              : {}),
            keywordPlanNetwork: 'GOOGLE_SEARCH',
          }
        )) as HistoricalMetricsResponse

        const volumeMap = new Map<string, number>()
        for (const result of response.results ?? []) {
          const keyword = result.text ?? ''
          const volume = Number(result.keywordMetrics?.avgMonthlySearches ?? '0')
          volumeMap.set(keyword.toLowerCase(), volume)
        }

        let batchUpdated = 0
        for (const kw of batch) {
          const volume = volumeMap.get(kw.keywordText.toLowerCase())
          if (volume != null) {
            await db
              .update(suggestionSnapshots)
              .set({ searchVolume: volume })
              .where(
                and(
                  eq(suggestionSnapshots.suggestionId, kw.suggestionId),
                  isNull(suggestionSnapshots.searchVolume)
                )
              )
            batchUpdated++
            totalUpdated++
          }
        }

        console.log(
          `  Batch ${batchNum}/${totalBatches}: ${batchUpdated}/${batch.length} updated`
        )
      } catch (error) {
        console.error(`  Batch ${batchNum}/${totalBatches} failed:`, error)
      }

      if (i + BATCH_SIZE < keywords.length) {
        await delay(THROTTLE_MS)
      }
    }
  }

  console.log(`\nVolume update complete. ${totalUpdated} keywords updated.`)
  return { updated: totalUpdated }
}
