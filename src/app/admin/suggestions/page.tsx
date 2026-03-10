import { getPaginatedSuggestions, getAllLanguages } from '@/lib/db/admin-queries'
import { getCategories } from '@/lib/db/queries'
import { SuggestionsTable } from '@/components/admin/suggestions-table'

export const dynamic = 'force-dynamic'

interface SuggestionsPageProps {
  searchParams: Promise<{
    page?: string
    language?: string
    categoryId?: string
    search?: string
  }>
}

export default async function SuggestionsPage({ searchParams }: SuggestionsPageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1

  const [result, categoriesList, languagesList] = await Promise.all([
    getPaginatedSuggestions({
      page,
      limit: 50,
      language: params.language,
      categoryId: params.categoryId,
      search: params.search,
    }),
    getCategories(),
    getAllLanguages(),
  ])

  const categoryOptions = categoriesList.map((c) => ({
    value: c.id,
    label: c.displayName,
  }))

  const categoryNames: Record<string, string> = {}
  for (const cat of categoriesList) {
    categoryNames[cat.id] = cat.displayName
  }

  const languageOptions = languagesList.map((l) => ({
    value: l.code,
    label: l.name,
  }))

  const languageDirections: Record<string, 'rtl' | 'ltr'> = {}
  for (const lang of languagesList) {
    languageDirections[lang.code] = lang.direction as 'rtl' | 'ltr'
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Suggestions</h2>
        <p className="text-sm text-muted-foreground">
          {result.total} total suggestions
        </p>
      </div>
      <SuggestionsTable
        suggestions={result.items}
        categories={categoryOptions}
        categoryNames={categoryNames}
        languages={languageOptions}
        languageDirections={languageDirections}
        currentPage={result.page}
        totalPages={result.totalPages}
        currentLanguage={params.language}
        currentCategoryId={params.categoryId}
        currentSearch={params.search}
      />
    </div>
  )
}
