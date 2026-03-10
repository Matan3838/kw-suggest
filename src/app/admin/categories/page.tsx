import { getPaginatedCategories, getCategoryUsageCounts } from '@/lib/db/admin-queries'
import { CategoriesTable } from '@/components/admin/categories-table'

export const dynamic = 'force-dynamic'

interface CategoriesPageProps {
  searchParams: Promise<{ page?: string }>
}

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1

  const [result, usageCounts] = await Promise.all([
    getPaginatedCategories({ page }),
    getCategoryUsageCounts(),
  ])

  const categoriesWithUsage = result.items.map((cat) => ({
    ...cat,
    usageCount: usageCounts.get(cat.id) ?? 0,
  }))

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Categories</h2>
        <p className="text-sm text-muted-foreground">
          {result.total} categories
        </p>
      </div>
      <CategoriesTable
        categories={categoriesWithUsage}
        currentPage={result.page}
        totalPages={result.totalPages}
      />
    </div>
  )
}
