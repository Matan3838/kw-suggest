'use client'

import { useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { KeywordBadge } from '@/components/keyword/keyword-badge'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { formatVolume } from '@/lib/utils/trending'

interface KeywordRow {
  id: string
  keywordText: string
  language: string
  questionType: string | null
  categoryId: string | null
  firstSeenAt: Date
  latestVolume: number | null
  latestPosition: number | null
  snapshotCount: number
}

interface KeywordTableProps {
  keywords: KeywordRow[]
  languageDirections: Record<string, 'rtl' | 'ltr'>
  categoryNames: Record<string, string>
  currentPage?: number
  totalPages?: number
  basePath?: string
}

export function KeywordTable({
  keywords,
  languageDirections,
  categoryNames,
  currentPage,
  totalPages,
  basePath,
}: KeywordTableProps) {
  const searchParams = useSearchParams()

  const isNew = (date: Date) => {
    const diffMs = Date.now() - new Date(date).getTime()
    return diffMs / (1000 * 60 * 60 * 24) <= 7
  }

  const buildPageUrl = useCallback(
    (page: number) => {
      const params = new URLSearchParams(searchParams.toString())
      if (page > 1) {
        params.set('page', String(page))
      } else {
        params.delete('page')
      }
      return `${basePath}${params.toString() ? `?${params}` : ''}`
    },
    [searchParams, basePath]
  )

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40%]">Keyword</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Volume</TableHead>
            <TableHead className="text-right">Position</TableHead>
            <TableHead className="text-right">Snapshots</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {keywords.map((kw) => (
            <TableRow key={kw.id}>
              <TableCell>
                <a
                  href={`/keyword/${kw.id}`}
                  className="hover:underline"
                >
                  <KeywordBadge
                    keyword={kw.keywordText}
                    direction={languageDirections[kw.language] ?? 'ltr'}
                  />
                </a>
                {isNew(kw.firstSeenAt) && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    New
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                {kw.questionType && kw.questionType !== 'other' && (
                  <Badge variant="outline">{kw.questionType}</Badge>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {kw.categoryId ? (categoryNames[kw.categoryId] ?? '—') : '—'}
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatVolume(kw.latestVolume)}
              </TableCell>
              <TableCell className="text-right font-mono">
                {kw.latestPosition ?? '—'}
              </TableCell>
              <TableCell className="text-right font-mono">
                {kw.snapshotCount}
              </TableCell>
            </TableRow>
          ))}
          {keywords.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                No keywords found. Run the scraper to collect data.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {currentPage != null && totalPages != null && basePath && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          buildUrl={buildPageUrl}
        />
      )}
    </div>
  )
}
