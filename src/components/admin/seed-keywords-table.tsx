'use client'

import { useRouter } from 'next/navigation'
import { useTransition, useCallback } from 'react'
import { toast } from 'sonner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { ConfirmDialog } from '@/components/admin/confirm-dialog'
import { toggleSeedKeywordActive, deleteSeedKeyword } from '@/app/admin/actions'

interface Seed {
  id: string
  keyword: string
  language: string
  categoryId: string | null
  isActive: boolean
  createdAt: Date
}

interface SeedKeywordsTableProps {
  seeds: Seed[]
  languages: { value: string; label: string }[]
  languageDirections: Record<string, 'rtl' | 'ltr'>
  categoryNames: Record<string, string>
  currentLanguage?: string
  currentPage: number
  totalPages: number
}

export function SeedKeywordsTable({
  seeds,
  languages,
  languageDirections,
  categoryNames,
  currentLanguage,
  currentPage,
  totalPages,
}: SeedKeywordsTableProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function buildUrl(overrides: { language?: string; page?: string }) {
    const params = new URLSearchParams()
    const lang = overrides.language ?? currentLanguage
    const pg = overrides.page ?? String(currentPage)
    if (lang && lang !== 'all') params.set('language', lang)
    if (pg !== '1') params.set('page', pg)
    return `/admin/seeds${params.toString() ? `?${params}` : ''}`
  }

  function handleLanguageFilter(value: string) {
    router.push(buildUrl({ language: value, page: '1' }))
  }

  const buildPageUrl = useCallback(
    (page: number) => buildUrl({ page: String(page) }),
    [currentLanguage, currentPage]
  )

  function handleToggle(id: string) {
    startTransition(async () => {
      const result = await toggleSeedKeywordActive(id)
      if (!result.success) {
        toast.error(result.error)
      }
    })
  }

  function handleDelete(id: string) {
    return async () => {
      const result = await deleteSeedKeyword(id)
      if (result.success) {
        toast.success('Seed keyword deleted')
      } else {
        toast.error(result.error)
      }
    }
  }

  return (
    <div>
      <div className="mb-4">
        <Select
          value={currentLanguage ?? 'all'}
          onValueChange={handleLanguageFilter}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Languages</SelectItem>
            {languages.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Keyword</TableHead>
            <TableHead>Language</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {seeds.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No seed keywords found
              </TableCell>
            </TableRow>
          )}
          {seeds.map((seed) => (
            <TableRow key={seed.id}>
              <TableCell
                dir={languageDirections[seed.language] ?? 'ltr'}
                style={{ unicodeBidi: 'isolate' }}
                className="font-medium"
              >
                {seed.keyword}
              </TableCell>
              <TableCell>{seed.language}</TableCell>
              <TableCell>
                {seed.categoryId ? (
                  <Badge variant="outline">
                    {categoryNames[seed.categoryId] ?? seed.categoryId}
                  </Badge>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={seed.isActive ? 'default' : 'secondary'}>
                  {seed.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggle(seed.id)}
                    disabled={isPending}
                  >
                    {seed.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <ConfirmDialog
                    title="Delete seed keyword"
                    description={`Are you sure you want to delete "${seed.keyword}"? This cannot be undone.`}
                    onConfirm={handleDelete(seed.id)}
                    trigger={
                      <Button variant="destructive" size="sm">
                        Delete
                      </Button>
                    }
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        buildUrl={buildPageUrl}
      />
    </div>
  )
}
