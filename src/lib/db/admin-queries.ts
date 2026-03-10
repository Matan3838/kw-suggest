import { desc, eq, count, sql, and, like } from 'drizzle-orm'
import { db } from './client'
import {
  seedKeywords,
  categories,
  questionTypes,
  languages,
  suggestions,
} from './schema'

const DEFAULT_PAGE_SIZE = 50

export async function getAllLanguages() {
  return db.select().from(languages).orderBy(languages.name)
}

export async function getPaginatedSeedKeywords({
  page = 1,
  limit = DEFAULT_PAGE_SIZE,
  language,
}: {
  page?: number
  limit?: number
  language?: string
}) {
  const whereClause = language ? eq(seedKeywords.language, language) : undefined

  const [totalResult] = await db
    .select({ total: count() })
    .from(seedKeywords)
    .where(whereClause)

  const total = totalResult.total
  const totalPages = Math.ceil(total / limit)
  const offset = (page - 1) * limit

  const items = await db
    .select()
    .from(seedKeywords)
    .where(whereClause)
    .orderBy(desc(seedKeywords.createdAt))
    .limit(limit)
    .offset(offset)

  return { items, total, totalPages, page }
}

export async function getPaginatedCategories({
  page = 1,
  limit = DEFAULT_PAGE_SIZE,
}: {
  page?: number
  limit?: number
}) {
  const [totalResult] = await db
    .select({ total: count() })
    .from(categories)

  const total = totalResult.total
  const totalPages = Math.ceil(total / limit)
  const offset = (page - 1) * limit

  const items = await db
    .select()
    .from(categories)
    .orderBy(categories.displayName)
    .limit(limit)
    .offset(offset)

  return { items, total, totalPages, page }
}

export async function getPaginatedQuestionTypes({
  page = 1,
  limit = DEFAULT_PAGE_SIZE,
}: {
  page?: number
  limit?: number
}) {
  const [totalResult] = await db
    .select({ total: count() })
    .from(questionTypes)

  const total = totalResult.total
  const totalPages = Math.ceil(total / limit)
  const offset = (page - 1) * limit

  const items = await db
    .select()
    .from(questionTypes)
    .orderBy(questionTypes.displayName)
    .limit(limit)
    .offset(offset)

  return { items, total, totalPages, page }
}

export async function getPaginatedLanguages({
  page = 1,
  limit = DEFAULT_PAGE_SIZE,
}: {
  page?: number
  limit?: number
}) {
  const [totalResult] = await db
    .select({ total: count() })
    .from(languages)

  const total = totalResult.total
  const totalPages = Math.ceil(total / limit)
  const offset = (page - 1) * limit

  const items = await db
    .select()
    .from(languages)
    .orderBy(languages.name)
    .limit(limit)
    .offset(offset)

  return { items, total, totalPages, page }
}

export async function getCategoryUsageCounts() {
  const results = await db
    .select({
      categoryId: suggestions.categoryId,
      usageCount: count(suggestions.id),
    })
    .from(suggestions)
    .where(sql`${suggestions.categoryId} IS NOT NULL`)
    .groupBy(suggestions.categoryId)

  const map = new Map<string, number>()
  for (const row of results) {
    if (row.categoryId) {
      map.set(row.categoryId, row.usageCount)
    }
  }
  return map
}

export async function getQuestionTypeUsageCounts() {
  const results = await db
    .select({
      questionType: suggestions.questionType,
      usageCount: count(suggestions.id),
    })
    .from(suggestions)
    .where(sql`${suggestions.questionType} IS NOT NULL`)
    .groupBy(suggestions.questionType)

  const map = new Map<string, number>()
  for (const row of results) {
    if (row.questionType) {
      map.set(row.questionType, row.usageCount)
    }
  }
  return map
}

export async function getPaginatedSuggestions({
  page = 1,
  limit = DEFAULT_PAGE_SIZE,
  language,
  categoryId,
  search,
}: {
  page?: number
  limit?: number
  language?: string
  categoryId?: string
  search?: string
}) {
  const conditions = []

  if (language) {
    conditions.push(eq(suggestions.language, language))
  }
  if (categoryId === 'uncategorized') {
    conditions.push(sql`${suggestions.categoryId} IS NULL`)
  } else if (categoryId) {
    conditions.push(eq(suggestions.categoryId, categoryId))
  }
  if (search) {
    conditions.push(like(suggestions.keywordText, `%${search}%`))
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const [totalResult] = await db
    .select({ total: count() })
    .from(suggestions)
    .where(whereClause)

  const total = totalResult.total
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
    })
    .from(suggestions)
    .where(whereClause)
    .orderBy(desc(suggestions.firstSeenAt))
    .limit(limit)
    .offset(offset)

  return { items, total, totalPages, page }
}
