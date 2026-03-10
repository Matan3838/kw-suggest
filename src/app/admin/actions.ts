'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db/client'
import { seedKeywords, categories, questionTypes, languages, suggestions } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

const seedKeywordSchema = z.object({
  keyword: z.string().min(1, 'Keyword is required'),
  language: z.string().min(1, 'Language is required'),
  categoryId: z.string().optional(),
})

const bulkSeedSchema = z.object({
  keywords: z.string().min(1, 'Keywords are required'),
  language: z.string().min(1, 'Language is required'),
  categoryId: z.string().optional(),
})

const categorySchema = z.object({
  name: z.string().min(1).regex(/^[a-z][a-z0-9_]*$/, 'Slug must be lowercase letters, numbers, and underscores'),
  displayName: z.string().min(1, 'Display name is required'),
})

const questionTypeSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  displayName: z.string().min(1, 'Display name is required'),
  patterns: z.array(z.string()),
})

const languageSchema = z.object({
  code: z.string().min(2).max(5, 'Code must be 2-5 characters'),
  name: z.string().min(1, 'Name is required'),
  direction: z.enum(['ltr', 'rtl']),
})

type ActionResult = { success: boolean; error?: string }

// --- Seed Keywords ---

export async function createSeedKeyword(formData: FormData): Promise<ActionResult> {
  const rawCategoryId = formData.get('categoryId') as string | null
  const parsed = seedKeywordSchema.safeParse({
    keyword: formData.get('keyword'),
    language: formData.get('language'),
    categoryId: rawCategoryId && rawCategoryId !== 'none' ? rawCategoryId : undefined,
  })
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message }
  }

  try {
    await db.insert(seedKeywords).values({
      keyword: parsed.data.keyword.trim(),
      language: parsed.data.language,
      categoryId: parsed.data.categoryId ?? null,
    }).onConflictDoNothing()

    revalidatePath('/admin/seeds')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to create seed keyword: ${error}` }
  }
}

export async function bulkCreateSeedKeywords(formData: FormData): Promise<ActionResult & { count?: number }> {
  const rawCatId = formData.get('categoryId') as string | null
  const parsed = bulkSeedSchema.safeParse({
    keywords: formData.get('keywords'),
    language: formData.get('language'),
    categoryId: rawCatId && rawCatId !== 'none' ? rawCatId : undefined,
  })
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message }
  }

  const keywordList = parsed.data.keywords
    .split('\n')
    .map((k) => k.trim())
    .filter((k) => k.length > 0)

  if (keywordList.length === 0) {
    return { success: false, error: 'No valid keywords provided' }
  }

  try {
    const values = keywordList.map((keyword) => ({
      keyword,
      language: parsed.data.language,
      categoryId: parsed.data.categoryId ?? null,
    }))

    await db.insert(seedKeywords).values(values).onConflictDoNothing()

    revalidatePath('/admin/seeds')
    return { success: true, count: keywordList.length }
  } catch (error) {
    return { success: false, error: `Failed to bulk create: ${error}` }
  }
}

export async function toggleSeedKeywordActive(id: string): Promise<ActionResult> {
  try {
    const [existing] = await db
      .select({ isActive: seedKeywords.isActive })
      .from(seedKeywords)
      .where(eq(seedKeywords.id, id))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Seed keyword not found' }
    }

    await db
      .update(seedKeywords)
      .set({ isActive: !existing.isActive })
      .where(eq(seedKeywords.id, id))

    revalidatePath('/admin/seeds')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to toggle: ${error}` }
  }
}

export async function deleteSeedKeyword(id: string): Promise<ActionResult> {
  try {
    await db.delete(seedKeywords).where(eq(seedKeywords.id, id))
    revalidatePath('/admin/seeds')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to delete: ${error}` }
  }
}

// --- Categories ---

export async function createCategory(formData: FormData): Promise<ActionResult> {
  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    displayName: formData.get('displayName'),
  })
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message }
  }

  try {
    await db.insert(categories).values({
      name: parsed.data.name,
      displayName: parsed.data.displayName,
    })

    revalidatePath('/admin/categories')
    return { success: true }
  } catch (error) {
    const msg = String(error)
    if (msg.includes('unique')) {
      return { success: false, error: 'A category with this name already exists' }
    }
    return { success: false, error: `Failed to create category: ${error}` }
  }
}

export async function updateCategory(id: string, formData: FormData): Promise<ActionResult> {
  const displayName = formData.get('displayName') as string
  if (!displayName?.trim()) {
    return { success: false, error: 'Display name is required' }
  }

  try {
    await db
      .update(categories)
      .set({ displayName: displayName.trim() })
      .where(eq(categories.id, id))

    revalidatePath('/admin/categories')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to update category: ${error}` }
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    await db.delete(categories).where(eq(categories.id, id))
    revalidatePath('/admin/categories')
    return { success: true }
  } catch (error) {
    const msg = String(error)
    if (msg.includes('foreign') || msg.includes('constraint')) {
      return { success: false, error: 'Cannot delete: category is used by suggestions. Reassign them first.' }
    }
    return { success: false, error: `Failed to delete category: ${error}` }
  }
}

// --- Question Types ---

export async function createQuestionType(formData: FormData): Promise<ActionResult> {
  const parsed = questionTypeSchema.safeParse({
    id: formData.get('id'),
    displayName: formData.get('displayName'),
    patterns: JSON.parse((formData.get('patterns') as string) || '[]'),
  })
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message }
  }

  try {
    await db.insert(questionTypes).values({
      id: parsed.data.id,
      displayName: parsed.data.displayName,
      patterns: parsed.data.patterns,
    })

    revalidatePath('/admin/question-types')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to create question type: ${error}` }
  }
}

export async function updateQuestionType(id: string, formData: FormData): Promise<ActionResult> {
  const displayName = formData.get('displayName') as string
  const patternsRaw = formData.get('patterns') as string

  if (!displayName?.trim()) {
    return { success: false, error: 'Display name is required' }
  }

  let patterns: string[]
  try {
    patterns = JSON.parse(patternsRaw || '[]')
  } catch {
    return { success: false, error: 'Invalid patterns format' }
  }

  try {
    await db
      .update(questionTypes)
      .set({ displayName: displayName.trim(), patterns })
      .where(eq(questionTypes.id, id))

    revalidatePath('/admin/question-types')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to update question type: ${error}` }
  }
}

// --- Languages ---

export async function createLanguage(formData: FormData): Promise<ActionResult> {
  const parsed = languageSchema.safeParse({
    code: formData.get('code'),
    name: formData.get('name'),
    direction: formData.get('direction'),
  })
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message }
  }

  try {
    await db.insert(languages).values({
      code: parsed.data.code,
      name: parsed.data.name,
      direction: parsed.data.direction,
    }).onConflictDoNothing()

    revalidatePath('/admin/languages')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to create language: ${error}` }
  }
}

export async function updateLanguage(code: string, formData: FormData): Promise<ActionResult> {
  const name = formData.get('name') as string
  const direction = formData.get('direction') as string

  if (!name?.trim()) {
    return { success: false, error: 'Name is required' }
  }
  if (direction !== 'ltr' && direction !== 'rtl') {
    return { success: false, error: 'Direction must be ltr or rtl' }
  }

  try {
    await db
      .update(languages)
      .set({ name: name.trim(), direction })
      .where(eq(languages.code, code))

    revalidatePath('/admin/languages')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to update language: ${error}` }
  }
}

export async function toggleLanguageActive(code: string): Promise<ActionResult> {
  try {
    const [existing] = await db
      .select({ isActive: languages.isActive })
      .from(languages)
      .where(eq(languages.code, code))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Language not found' }
    }

    await db
      .update(languages)
      .set({ isActive: !existing.isActive })
      .where(eq(languages.code, code))

    revalidatePath('/admin/languages')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to toggle language: ${error}` }
  }
}

// --- Suggestions ---

export async function updateSuggestionCategory(
  suggestionId: string,
  categoryId: string | null
): Promise<ActionResult> {
  try {
    await db
      .update(suggestions)
      .set({ categoryId })
      .where(eq(suggestions.id, suggestionId))

    revalidatePath('/admin/suggestions')
    return { success: true }
  } catch (error) {
    return { success: false, error: `Failed to update category: ${error}` }
  }
}
