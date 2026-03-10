import { desc, eq, sql, and, gte, lte, count } from 'drizzle-orm'
import { db } from './client'
import {
  suggestions,
  suggestionSnapshots,
  categories,
  questionTypes,
  languages,
  seedKeywords,
  scrapeRuns,
} from './schema'

export async function getTrendingKeywords({
  language,
  questionType,
  categoryId,
  limit = 50,
  daysBack = 7,
}: {
  language?: string
  questionType?: string
  categoryId?: string
  limit?: number
  daysBack?: number
}) {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - daysBack)
  const cutoffStr = cutoffDate.toISOString().split('T')[0]

  const conditions = [gte(suggestionSnapshots.capturedAt, cutoffStr)]

  if (language) {
    conditions.push(eq(suggestions.language, language))
  }
  if (questionType) {
    conditions.push(eq(suggestions.questionType, questionType))
  }
  if (categoryId) {
    conditions.push(eq(suggestions.categoryId, categoryId))
  }

  const results = await db
    .select({
      id: suggestions.id,
      keywordText: suggestions.keywordText,
      language: suggestions.language,
      questionType: suggestions.questionType,
      categoryId: suggestions.categoryId,
      firstSeenAt: suggestions.firstSeenAt,
      latestVolume: sql<number>`MAX(${suggestionSnapshots.searchVolume})`,
      latestPosition: sql<number>`MIN(${suggestionSnapshots.position})`,
      snapshotCount: count(suggestionSnapshots.id),
    })
    .from(suggestions)
    .innerJoin(
      suggestionSnapshots,
      eq(suggestions.id, suggestionSnapshots.suggestionId)
    )
    .where(and(...conditions))
    .groupBy(suggestions.id)
    .orderBy(desc(sql`MAX(${suggestionSnapshots.searchVolume})`))
    .limit(limit)

  return results
}

export async function getPaginatedTrendingKeywords({
  page = 1,
  limit = 50,
  language,
  questionType,
  categoryId,
  daysBack = 30,
}: {
  page?: number
  limit?: number
  language?: string
  questionType?: string
  categoryId?: string
  daysBack?: number
}) {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - daysBack)
  const cutoffStr = cutoffDate.toISOString().split('T')[0]

  const conditions = [gte(suggestionSnapshots.capturedAt, cutoffStr)]

  if (language) {
    conditions.push(eq(suggestions.language, language))
  }
  if (questionType) {
    conditions.push(eq(suggestions.questionType, questionType))
  }
  if (categoryId) {
    conditions.push(eq(suggestions.categoryId, categoryId))
  }

  const countResult = await db
    .select({ total: count(sql`DISTINCT ${suggestions.id}`) })
    .from(suggestions)
    .innerJoin(
      suggestionSnapshots,
      eq(suggestions.id, suggestionSnapshots.suggestionId)
    )
    .where(and(...conditions))

  const total = countResult[0].total
  const totalPages = Math.ceil(total / limit)
  const offset = (page - 1) * limit

  const items = await db
    .select({
      id: suggestions.id,
      keywordText: suggestions.keywordText,
      language: suggestions.language,
      questionType: suggestions.questionType,
      categoryId: suggestions.categoryId,
      firstSeenAt: suggestions.firstSeenAt,
      latestVolume: sql<number>`MAX(${suggestionSnapshots.searchVolume})`,
      latestPosition: sql<number>`MIN(${suggestionSnapshots.position})`,
      snapshotCount: count(suggestionSnapshots.id),
    })
    .from(suggestions)
    .innerJoin(
      suggestionSnapshots,
      eq(suggestions.id, suggestionSnapshots.suggestionId)
    )
    .where(and(...conditions))
    .groupBy(suggestions.id)
    .orderBy(desc(sql`MAX(${suggestionSnapshots.searchVolume})`))
    .limit(limit)
    .offset(offset)

  return { items, total, totalPages, page }
}

export async function getKeywordWithSnapshots(keywordId: string) {
  const keyword = await db
    .select()
    .from(suggestions)
    .where(eq(suggestions.id, keywordId))
    .limit(1)

  if (keyword.length === 0) return null

  const snapshots = await db
    .select()
    .from(suggestionSnapshots)
    .where(eq(suggestionSnapshots.suggestionId, keywordId))
    .orderBy(desc(suggestionSnapshots.capturedAt))

  const category = keyword[0].categoryId
    ? await db
        .select()
        .from(categories)
        .where(eq(categories.id, keyword[0].categoryId))
        .limit(1)
    : []

  return {
    ...keyword[0],
    category: category[0] ?? null,
    snapshots,
  }
}

export async function getNewKeywords({
  language,
  daysBack = 7,
  limit = 20,
}: {
  language?: string
  daysBack?: number
  limit?: number
}) {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - daysBack)

  const conditions = [gte(suggestions.firstSeenAt, cutoffDate)]
  if (language) {
    conditions.push(eq(suggestions.language, language))
  }

  return db
    .select()
    .from(suggestions)
    .where(and(...conditions))
    .orderBy(desc(suggestions.firstSeenAt))
    .limit(limit)
}

export async function getCategories() {
  return db.select().from(categories).orderBy(categories.displayName)
}

export async function getQuestionTypes() {
  return db.select().from(questionTypes).orderBy(questionTypes.displayName)
}

export async function getLanguages() {
  return db
    .select()
    .from(languages)
    .where(eq(languages.isActive, true))
    .orderBy(languages.name)
}

export async function getActiveSeedKeywords(language: string) {
  return db
    .select()
    .from(seedKeywords)
    .where(
      and(eq(seedKeywords.language, language), eq(seedKeywords.isActive, true))
    )
}

export async function getDashboardStats() {
  const [totalKeywords] = await db
    .select({ count: count() })
    .from(suggestions)

  const [totalSnapshots] = await db
    .select({ count: count() })
    .from(suggestionSnapshots)

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const [newThisWeek] = await db
    .select({ count: count() })
    .from(suggestions)
    .where(gte(suggestions.firstSeenAt, sevenDaysAgo))

  const [lastRun] = await db
    .select()
    .from(scrapeRuns)
    .orderBy(desc(scrapeRuns.startedAt))
    .limit(1)

  return {
    totalKeywords: totalKeywords.count,
    totalSnapshots: totalSnapshots.count,
    newThisWeek: newThisWeek.count,
    lastRun: lastRun ?? null,
  }
}

export async function upsertSuggestion({
  keywordText,
  language,
  seedKeywordId,
  questionType,
  categoryId,
}: {
  keywordText: string
  language: string
  seedKeywordId?: string
  questionType?: string
  categoryId?: string
}) {
  const [result] = await db
    .insert(suggestions)
    .values({
      keywordText,
      language,
      seedKeywordId,
      questionType,
      categoryId,
    })
    .onConflictDoUpdate({
      target: [suggestions.keywordText, suggestions.language],
      set: {
        seedKeywordId: seedKeywordId ?? sql`${suggestions.seedKeywordId}`,
        questionType: questionType ?? sql`${suggestions.questionType}`,
        categoryId: categoryId ?? sql`${suggestions.categoryId}`,
      },
    })
    .returning()

  return result
}

export async function insertSnapshot({
  suggestionId,
  position,
  searchVolume,
}: {
  suggestionId: string
  position?: number
  searchVolume?: number
}) {
  const today = new Date().toISOString().split('T')[0]

  const [result] = await db
    .insert(suggestionSnapshots)
    .values({
      suggestionId,
      position,
      searchVolume,
      capturedAt: today,
    })
    .onConflictDoNothing()
    .returning()

  return result
}

export async function createScrapeRun(language: string) {
  const [run] = await db
    .insert(scrapeRuns)
    .values({ language, status: 'running' })
    .returning()

  return run
}

export async function completeScrapeRun(
  runId: string,
  data: { seedCount: number; suggestionCount: number }
) {
  await db
    .update(scrapeRuns)
    .set({
      status: 'completed',
      completedAt: new Date(),
      seedCount: data.seedCount,
      suggestionCount: data.suggestionCount,
    })
    .where(eq(scrapeRuns.id, runId))
}

export async function failScrapeRun(runId: string, errorMessage: string) {
  await db
    .update(scrapeRuns)
    .set({
      status: 'failed',
      completedAt: new Date(),
      errorMessage,
    })
    .where(eq(scrapeRuns.id, runId))
}
