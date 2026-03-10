'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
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
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { updateSuggestionCategory } from '@/app/admin/actions'

interface Suggestion {
  id: string
  keywordText: string
  language: string
  questionType: string | null
  categoryId: string | null
  firstSeenAt: Date
}

interface SuggestionsTableProps {
  suggestions: Suggestion[]
  categories: { value: string; label: string }[]
  categoryNames: Record<string, string>
  languages: { value: string; label: string }[]
  languageDirections: Record<string, 'rtl' | 'ltr'>
  currentPage: number
  totalPages: number
  currentLanguage?: string
  currentCategoryId?: string
  currentSearch?: string
}

export function SuggestionsTable({
  suggestions,
  categories,
  categoryNames,
  languages,
  languageDirections,
  currentPage,
  totalPages,
  currentLanguage,
  currentCategoryId,
  currentSearch,
}: SuggestionsTableProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function buildUrl(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams()
    const values = {
      language: currentLanguage,
      categoryId: currentCategoryId,
      search: currentSearch,
      page: String(currentPage),
      ...overrides,
    }
    for (const [key, val] of Object.entries(values)) {
      if (val && val !== 'all') {
        params.set(key, val)
      }
    }
    return `/admin/suggestions${params.toString() ? `?${params}` : ''}`
  }

  function handleFilter(key: string, value: string) {
    router.push(buildUrl({ [key]: value === 'all' ? undefined : value, page: '1' }))
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const search = (formData.get('search') as string)?.trim()
    router.push(buildUrl({ search: search || undefined, page: '1' }))
  }

  function handleCategoryChange(suggestionId: string, categoryId: string) {
    startTransition(async () => {
      const result = await updateSuggestionCategory(
        suggestionId,
        categoryId === 'none' ? null : categoryId
      )
      if (result.success) {
        toast.success('Category updated')
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <Select
          value={currentLanguage ?? 'all'}
          onValueChange={(v) => handleFilter('language', v)}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Language" />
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

        <Select
          value={currentCategoryId ?? 'all'}
          onValueChange={(v) => handleFilter('categoryId', v)}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="uncategorized">Uncategorized</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            name="search"
            placeholder="Search keywords..."
            defaultValue={currentSearch ?? ''}
            className="w-48"
          />
          <Button type="submit" variant="outline" size="sm">
            Search
          </Button>
        </form>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Keyword</TableHead>
            <TableHead>Language</TableHead>
            <TableHead>Question Type</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>First Seen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suggestions.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No suggestions found
              </TableCell>
            </TableRow>
          )}
          {suggestions.map((s) => (
            <TableRow key={s.id}>
              <TableCell
                dir={languageDirections[s.language] ?? 'ltr'}
                style={{ unicodeBidi: 'isolate' }}
                className="font-medium"
              >
                {s.keywordText}
              </TableCell>
              <TableCell>{s.language}</TableCell>
              <TableCell>
                {s.questionType ? (
                  <Badge variant="outline">{s.questionType}</Badge>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                <Select
                  value={s.categoryId ?? 'none'}
                  onValueChange={(v) => handleCategoryChange(s.id, v)}
                  disabled={isPending}
                >
                  <SelectTrigger className="h-8 w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No category</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {new Date(s.firstSeenAt).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        buildUrl={(page) => buildUrl({ page: String(page) })}
      />
    </div>
  )
}
