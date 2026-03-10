import { getPaginatedSeedKeywords, getAllLanguages } from '@/lib/db/admin-queries'
import { getCategories } from '@/lib/db/queries'
import { SeedKeywordsTable } from '@/components/admin/seed-keywords-table'
import { AddSeedDialog } from '@/components/admin/add-seed-dialog'
import { BulkAddSeedsDialog } from '@/components/admin/bulk-add-seeds-dialog'

export const dynamic = 'force-dynamic'

interface SeedsPageProps {
  searchParams: Promise<{ language?: string; page?: string }>
}

export default async function SeedsPage({ searchParams }: SeedsPageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1

  const [result, languagesList, categoriesList] = await Promise.all([
    getPaginatedSeedKeywords({ page, language: params.language }),
    getAllLanguages(),
    getCategories(),
  ])

  const languageOptions = languagesList.map((l) => ({
    value: l.code,
    label: l.name,
  }))

  const categoryOptions = categoriesList.map((c) => ({
    value: c.id,
    label: c.displayName,
  }))

  const categoryNames: Record<string, string> = {}
  for (const cat of categoriesList) {
    categoryNames[cat.id] = cat.displayName
  }

  const languageDirections: Record<string, 'rtl' | 'ltr'> = {}
  for (const lang of languagesList) {
    languageDirections[lang.code] = lang.direction as 'rtl' | 'ltr'
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Seed Keywords</h2>
          <p className="text-sm text-muted-foreground">
            {result.total} seed keywords
          </p>
        </div>
        <div className="flex gap-2">
          <AddSeedDialog languages={languageOptions} categories={categoryOptions} />
          <BulkAddSeedsDialog languages={languageOptions} categories={categoryOptions} />
        </div>
      </div>
      <SeedKeywordsTable
        seeds={result.items}
        languages={languageOptions}
        languageDirections={languageDirections}
        categoryNames={categoryNames}
        currentLanguage={params.language}
        currentPage={result.page}
        totalPages={result.totalPages}
      />
    </div>
  )
}
