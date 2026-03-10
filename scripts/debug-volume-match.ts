import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import { db } from '../src/lib/db/client'
import { suggestions, suggestionSnapshots } from '../src/lib/db/schema'
import { sql } from 'drizzle-orm'

const HEBREW_LANGUAGE_CONSTANT = 'languageConstants/1027'
const ISRAEL_GEO_CONSTANT = 'geoTargetConstants/2376'

async function main() {
  // Step 1: Get sample keywords from DB
  const rows = await db
    .select({
      id: suggestions.id,
      keywordText: suggestions.keywordText,
      language: suggestions.language,
      latestSnapshotId: sql<string>`(
        SELECT id FROM suggestion_snapshots
        WHERE suggestion_id = ${suggestions.id}
        ORDER BY captured_at DESC
        LIMIT 1
      )`,
    })
    .from(suggestions)
    .limit(5)

  console.log('=== Sample keywords from DB ===')
  for (const r of rows) {
    console.log(`  "${r.keywordText}" (lang: ${r.language}, snapshotId: ${r.latestSnapshotId})`)
  }

  // Step 2: Get access token
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_ADS_CLIENT_ID!,
      client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET!,
      refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN!,
      grant_type: 'refresh_token',
    }),
  })
  const { access_token: accessToken } = await tokenRes.json()

  const cid = process.env.GOOGLE_ADS_CUSTOMER_ID!
  const devToken = process.env.GOOGLE_ADS_DEVELOPER_TOKEN!
  const keywords = rows.map((r) => r.keywordText)

  console.log('\n=== Sending to generateKeywordHistoricalMetrics ===')
  console.log('Keywords:', keywords)
  console.log('Language:', HEBREW_LANGUAGE_CONSTANT)
  console.log('Geo:', ISRAEL_GEO_CONSTANT)

  const res = await fetch(
    `https://googleads.googleapis.com/v20/customers/${cid}:generateKeywordHistoricalMetrics`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'developer-token': devToken,
        'login-customer-id': cid,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        keywords,
        language: HEBREW_LANGUAGE_CONSTANT,
        geoTargetConstants: [ISRAEL_GEO_CONSTANT],
        keywordPlanNetwork: 'GOOGLE_SEARCH',
      }),
    }
  )

  const data = await res.json()
  console.log('\n=== API Response ===')
  console.log('Status:', res.status)
  console.log('Results count:', data.results?.length ?? 0)

  if (data.error) {
    console.log('Error:', JSON.stringify(data.error, null, 2))
    process.exit(1)
  }

  if (data.results) {
    console.log('\n=== Results ===')
    for (const r of data.results) {
      console.log(`  "${r.text}" -> avgMonthlySearches: ${r.keywordMetrics?.avgMonthlySearches ?? 'N/A'}`)
    }
  }

  // Step 3: Test matching logic
  console.log('\n=== Matching Test ===')
  const volumeMap = new Map<string, number>()
  for (const result of data.results ?? []) {
    const keyword = result.text ?? ''
    const volume = result.keywordMetrics?.avgMonthlySearches ?? '0'
    volumeMap.set(keyword.toLowerCase(), Number(volume))
  }

  console.log('Volume map entries:')
  for (const [k, v] of volumeMap) {
    console.log(`  "${k}" -> ${v}`)
  }

  console.log('\nDB keyword lookups:')
  for (const kw of rows) {
    const lookupKey = kw.keywordText.toLowerCase()
    const found = volumeMap.get(lookupKey)
    console.log(`  DB: "${kw.keywordText}" -> lookup key: "${lookupKey}" -> found: ${found ?? 'NOT FOUND'} | hasSnapshot: ${!!kw.latestSnapshotId}`)
  }

  process.exit(0)
}

main().catch((err) => {
  console.error('Failed:', err)
  process.exit(1)
})
