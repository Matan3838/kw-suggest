import { db } from '../db/client'
import { categories, questionTypes } from '../db/schema'
import {
  getActiveSeedKeywords,
  upsertSuggestion,
  insertSnapshot,
  createScrapeRun,
  completeScrapeRun,
  failScrapeRun,
} from '../db/queries'
import { fetchWithRetry, generatePrefixes, delay } from './fetch-suggestions'
import { classifyQuestionType, classifyCategory } from './categorizer'

const THROTTLE_MS = 300

export async function runScrapePipeline(language: string) {
  const run = await createScrapeRun(language)
  console.log(`Started scrape run ${run.id} for language: ${language}`)

  try {
    const seeds = await getActiveSeedKeywords(language)
    console.log(`Found ${seeds.length} active seed keywords`)

    const qtRows = await db.select().from(questionTypes)
    const catRows = await db.select().from(categories)

    const categoriesMap = new Map(catRows.map((c) => [c.name, c.id]))

    let totalSuggestions = 0
    const seenKeywords = new Set<string>()

    for (let i = 0; i < seeds.length; i++) {
      const seed = seeds[i]
      console.log(
        `[${i + 1}/${seeds.length}] Processing seed: "${seed.keyword}"`
      )

      const prefixes = generatePrefixes(seed.keyword, language)

      for (const prefix of prefixes) {
        try {
          const result = await fetchWithRetry(prefix, language)

          for (let pos = 0; pos < result.suggestions.length; pos++) {
            const suggestionText = result.suggestions[pos]
            const key = `${suggestionText}:${language}`

            if (seenKeywords.has(key)) continue
            seenKeywords.add(key)

            const qType = classifyQuestionType(suggestionText, qtRows as Array<{ id: string; displayName: string; patterns: string[] }>)
            const catId = classifyCategory(suggestionText, categoriesMap) ?? seed.categoryId ?? undefined

            const suggestion = await upsertSuggestion({
              keywordText: suggestionText,
              language,
              seedKeywordId: seed.id,
              questionType: qType,
              categoryId: catId,
            })

            await insertSnapshot({
              suggestionId: suggestion.id,
              position: pos + 1,
            })

            totalSuggestions++
          }

          await delay(THROTTLE_MS)
        } catch (error) {
          console.error(`Failed to fetch suggestions for "${prefix}":`, error)
        }
      }
    }

    await completeScrapeRun(run.id, {
      seedCount: seeds.length,
      suggestionCount: totalSuggestions,
    })

    console.log(
      `Scrape run ${run.id} completed. ${totalSuggestions} suggestions collected.`
    )

    return { runId: run.id, seedCount: seeds.length, suggestionCount: totalSuggestions }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    await failScrapeRun(run.id, message)
    console.error(`Scrape run ${run.id} failed:`, message)
    throw error
  }
}
