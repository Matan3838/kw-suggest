import { Suspense } from 'react'
import { getDashboardStats, getTrendingKeywords, getNewKeywords, getCategories, getLanguages } from '@/lib/db/queries'
import { StatsOverview } from '@/components/dashboard/stats-overview'
import { KeywordTable } from '@/components/dashboard/keyword-table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [stats, trending, newKeywords, categoriesList, languagesList] =
    await Promise.all([
      getDashboardStats(),
      getTrendingKeywords({ limit: 20 }),
      getNewKeywords({ limit: 10 }),
      getCategories(),
      getLanguages(),
    ])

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
        <h1 className="text-3xl font-bold">Keyword Trends</h1>
        <p className="mt-1 text-muted-foreground">
          Discover trending search queries from Google Autocomplete
        </p>
      </div>

      <StatsOverview
        totalKeywords={stats.totalKeywords}
        newThisWeek={stats.newThisWeek}
        totalSnapshots={stats.totalSnapshots}
        lastRunStatus={stats.lastRun?.status ?? null}
        lastRunDate={stats.lastRun?.startedAt ?? null}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>Trending Keywords</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={null}>
              <KeywordTable
                keywords={trending}
                languageDirections={languageDirections}
                categoryNames={categoryNames}
              />
            </Suspense>
          </CardContent>
        </Card>

        {newKeywords.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recently Discovered</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {newKeywords.map((kw) => (
                  <a
                    key={kw.id}
                    href={`/keyword/${kw.id}`}
                    className="rounded-full border px-3 py-1 text-sm hover:bg-accent transition-colors"
                    dir={languageDirections[kw.language] ?? 'ltr'}
                    style={{ unicodeBidi: 'isolate' }}
                  >
                    {kw.keywordText}
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
