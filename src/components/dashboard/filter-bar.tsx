'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface FilterOption {
  value: string
  label: string
}

interface FilterBarProps {
  languages: FilterOption[]
  questionTypes: FilterOption[]
  categories: FilterOption[]
}

export function FilterBar({
  languages,
  questionTypes,
  categories,
}: FilterBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentLanguage = searchParams.get('language') ?? ''
  const currentQuestionType = searchParams.get('questionType') ?? ''
  const currentCategory = searchParams.get('category') ?? ''

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`/explore?${params.toString()}`)
  }

  return (
    <div className="flex flex-wrap gap-4">
      <Select
        value={currentLanguage || 'all'}
        onValueChange={(v) => updateFilter('language', v)}
      >
        <SelectTrigger className="w-[160px]">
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
        value={currentQuestionType || 'all'}
        onValueChange={(v) => updateFilter('questionType', v)}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Question Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          {questionTypes.map((qt) => (
            <SelectItem key={qt.value} value={qt.value}>
              {qt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={currentCategory || 'all'}
        onValueChange={(v) => updateFilter('category', v)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat.value} value={cat.value}>
              {cat.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
