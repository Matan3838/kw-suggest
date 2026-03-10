import {
  pgTable,
  text,
  uuid,
  boolean,
  timestamp,
  smallint,
  integer,
  date,
  jsonb,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core'

export const languages = pgTable('languages', {
  code: text('code').primaryKey(),
  name: text('name').notNull(),
  direction: text('direction').notNull().default('ltr'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const seedKeywords = pgTable(
  'seed_keywords',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    keyword: text('keyword').notNull(),
    language: text('language')
      .notNull()
      .references(() => languages.code),
    categoryId: uuid('category_id').references(() => categories.id),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('seed_keywords_keyword_language_idx').on(table.keyword, table.language),
  ]
)

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  displayName: text('display_name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const questionTypes = pgTable('question_types', {
  id: text('id').primaryKey(),
  displayName: text('display_name').notNull(),
  patterns: jsonb('patterns').notNull().default([]),
})

export const suggestions = pgTable(
  'suggestions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    keywordText: text('keyword_text').notNull(),
    language: text('language')
      .notNull()
      .references(() => languages.code),
    seedKeywordId: uuid('seed_keyword_id').references(() => seedKeywords.id),
    questionType: text('question_type').references(() => questionTypes.id),
    categoryId: uuid('category_id').references(() => categories.id),
    firstSeenAt: timestamp('first_seen_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('suggestions_keyword_language_idx').on(table.keywordText, table.language),
    index('suggestions_language_idx').on(table.language),
    index('suggestions_question_type_idx').on(table.questionType),
    index('suggestions_category_idx').on(table.categoryId),
    index('suggestions_first_seen_idx').on(table.firstSeenAt),
  ]
)

export const suggestionSnapshots = pgTable(
  'suggestion_snapshots',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    suggestionId: uuid('suggestion_id')
      .notNull()
      .references(() => suggestions.id, { onDelete: 'cascade' }),
    position: smallint('position'),
    searchVolume: integer('search_volume'),
    capturedAt: date('captured_at').notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('snapshots_suggestion_date_idx').on(table.suggestionId, table.capturedAt),
    index('snapshots_suggestion_idx').on(table.suggestionId),
    index('snapshots_captured_at_idx').on(table.capturedAt),
    index('snapshots_volume_idx').on(table.searchVolume),
  ]
)

export const scrapeRuns = pgTable('scrape_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  status: text('status').notNull().default('running'),
  seedCount: integer('seed_count').default(0),
  suggestionCount: integer('suggestion_count').default(0),
  errorMessage: text('error_message'),
  language: text('language').references(() => languages.code),
})
