import { getPaginatedQuestionTypes, getQuestionTypeUsageCounts } from '@/lib/db/admin-queries'
import { QuestionTypesTable } from '@/components/admin/question-types-table'

export const dynamic = 'force-dynamic'

interface QuestionTypesPageProps {
  searchParams: Promise<{ page?: string }>
}

export default async function QuestionTypesPage({ searchParams }: QuestionTypesPageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1

  const [result, usageCounts] = await Promise.all([
    getPaginatedQuestionTypes({ page }),
    getQuestionTypeUsageCounts(),
  ])

  const questionTypesWithUsage = result.items.map((qt) => ({
    ...qt,
    patterns: (qt.patterns ?? []) as string[],
    usageCount: usageCounts.get(qt.id) ?? 0,
  }))

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Question Types</h2>
        <p className="text-sm text-muted-foreground">
          {result.total} question types
        </p>
      </div>
      <QuestionTypesTable
        questionTypes={questionTypesWithUsage}
        currentPage={result.page}
        totalPages={result.totalPages}
      />
    </div>
  )
}
