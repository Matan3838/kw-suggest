import { notFound } from 'next/navigation'
import { getKeywordWithSnapshots, getLanguages } from '@/lib/db/queries'
import { KeywordBadge } from '@/components/keyword/keyword-badge'
import { TrendChart } from '@/components/dashboard/trend-chart'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatVolume } from '@/lib/utils/trending'
import { isNewKeyword } from '@/lib/utils/trending'

export const dynamic = 'force-dynamic'

interface KeywordPageProps {
  params: Promise<{ id: string }>
}

export default async function KeywordPage({ params }: KeywordPageProps) {
  const { id } = await params

  const [keyword, languagesList] = await Promise.all([
    getKeywordWithSnapshots(id),
    getLanguages(),
  ])

  if (!keyword) notFound()

  const langRecord = languagesList.find((l) => l.code === keyword.language)
  const direction = (langRecord?.direction ?? 'ltr') as 'rtl' | 'ltr'

  const latestSnapshot = keyword.snapshots[0] ?? null
  const isNew = isNewKeyword(keyword.firstSeenAt)

  const chartData = keyword.snapshots.map((s) => ({
    capturedAt: s.capturedAt,
    searchVolume: s.searchVolume,
    position: s.position,
  }))

  return (
    <main className="min-h-screen p-6 max-w-5xl mx-auto">
      <div className="mb-2">
        <a
          href="/"
          className="text-sm text-muted-foreground hover:underline"
        >
          &larr; Back to Dashboard
        </a>
      </div>

      <div className="mb-8 flex items-center gap-3">
        <h1 className="text-3xl font-bold">
          <KeywordBadge keyword={keyword.keywordText} direction={direction} />
        </h1>
        {isNew && <Badge variant="secondary">New</Badge>}
        {keyword.questionType && keyword.questionType !== 'other' && (
          <Badge variant="outline">{keyword.questionType}</Badge>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Language
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">
              {langRecord?.name ?? keyword.language}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Search Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold font-mono">
              {formatVolume(latestSnapshot?.searchVolume)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">
              {keyword.category?.displayName ?? 'Uncategorized'}
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator className="mb-8" />

      <div className="grid gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Search Volume Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendChart
              snapshots={chartData}
              dataKey="searchVolume"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Autocomplete Position Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendChart
              snapshots={chartData}
              dataKey="position"
              title="Lower position = higher in autocomplete results"
            />
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 text-sm text-muted-foreground">
        First seen: {new Date(keyword.firstSeenAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
        {' | '}
        Total snapshots: {keyword.snapshots.length}
      </div>
    </main>
  )
}
