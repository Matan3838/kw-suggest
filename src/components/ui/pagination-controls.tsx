'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

interface PaginationControlsProps {
  currentPage: number
  totalPages: number
  buildUrl: (page: number) => string
}

export function PaginationControls({
  currentPage,
  totalPages,
  buildUrl,
}: PaginationControlsProps) {
  const router = useRouter()

  if (totalPages <= 1) return null

  return (
    <div className="mt-4 flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        Page {currentPage} of {totalPages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => router.push(buildUrl(currentPage - 1))}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => router.push(buildUrl(currentPage + 1))}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
