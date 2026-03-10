import { getPaginatedLanguages } from '@/lib/db/admin-queries'
import { LanguagesTable } from '@/components/admin/languages-table'

export const dynamic = 'force-dynamic'

interface LanguagesPageProps {
  searchParams: Promise<{ page?: string }>
}

export default async function LanguagesPage({ searchParams }: LanguagesPageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1

  const result = await getPaginatedLanguages({ page })

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Languages</h2>
        <p className="text-sm text-muted-foreground">
          {result.total} languages
        </p>
      </div>
      <LanguagesTable
        languages={result.items}
        currentPage={result.page}
        totalPages={result.totalPages}
      />
    </div>
  )
}
