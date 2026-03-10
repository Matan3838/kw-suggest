import { Suspense } from 'react'
import {
  getPaginatedTrendingKeywords,
  getCategories,
  getQuestionTypes,
  getLanguages,
} from '@/lib/db/queries'
import { FilterBar } from '@/components/dashboard/filter-bar'
import { KeywordTable } from '@/components/dashboard/keyword-table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

interface ExplorePageProps {
  searchParams: Promise<{
    language?: string
    questionType?: string
    category?: string
    page?: string
  }>
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1

  const [categoriesList, questionTypesList, languagesList] = await Promise.all([
    getCategories(),
    getQuestionTypes(),
    getLanguages(),
  ])

  const result = await getPaginatedTrendingKeywords({
    page,
    limit: 50,
    language: params.language,
    questionType: params.questionType,
    categoryId: params.category,
    daysBack: 30,
  })

  const languageDirections: Record<string, 'rtl' | 'ltr'> = {}
  for (const lang of languagesList) {
    languageDirections[lang.code] = lang.direction as 'rtl' | 'ltr'
  }

  const categoryNames: Record<string, string> = {}
  for (const cat of categoriesList) {
    categoryNames[cat.id] = cat.displayName
  }

  return (
    <main className="min-h-screen p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Explore Keywords</h1>
        <p className="mt-1 text-muted-foreground">
          Browse and filter keywords by language, type, and category
        </p>
      </div>

      <div className="mb-6">
        <Suspense fallback={null}>
          <FilterBar
            languages={languagesList.map((l) => ({
              value: l.code,
              label: l.name,
            }))}
            questionTypes={questionTypesList
              .filter((qt) => qt.id !== 'other')
              .map((qt) => ({
                value: qt.id,
                label: qt.displayName,
              }))}
            categories={categoriesList.map((c) => ({
              value: c.id,
              label: c.displayName,
            }))}
          />
        </Suspense>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Results ({result.total})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <KeywordTable
            keywords={result.items}
            languageDirections={languageDirections}
            categoryNames={categoryNames}
            currentPage={result.page}
            totalPages={result.totalPages}
            basePath="/explore"
          />
        </CardContent>
      </Card>
    </main>
  )
}
