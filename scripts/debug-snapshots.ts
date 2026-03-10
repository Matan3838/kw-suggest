import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import { db } from '../src/lib/db/client'
import { sql } from 'drizzle-orm'

async function main() {
  const snapCount = await db.execute(
    sql`SELECT COUNT(*) as cnt FROM suggestion_snapshots`
  )
  console.log('Total snapshots:', snapCount)

  const sample = await db.execute(
    sql`SELECT s.id as suggestion_id, s.keyword_text, ss.id as snapshot_id, ss.search_volume, ss.captured_at
        FROM suggestions s
        LEFT JOIN suggestion_snapshots ss ON ss.suggestion_id = s.id
        LIMIT 10`
  )
  console.log('\nSample joins:')
  for (const row of sample) {
    console.log(`  "${(row as Record<string, unknown>).keyword_text}" -> snapshot: ${(row as Record<string, unknown>).snapshot_id}, volume: ${(row as Record<string, unknown>).search_volume}`)
  }

  // Check how many suggestions have snapshots
  const withSnapshots = await db.execute(
    sql`SELECT COUNT(DISTINCT s.id) as cnt
        FROM suggestions s
        INNER JOIN suggestion_snapshots ss ON ss.suggestion_id = s.id`
  )
  console.log('\nSuggestions with snapshots:', withSnapshots)

  const totalSuggestions = await db.execute(
    sql`SELECT COUNT(*) as cnt FROM suggestions`
  )
  console.log('Total suggestions:', totalSuggestions)

  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
