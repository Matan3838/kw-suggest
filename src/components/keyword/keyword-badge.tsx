interface KeywordBadgeProps {
  keyword: string
  direction: 'rtl' | 'ltr'
  className?: string
}

export function KeywordBadge({ keyword, direction, className = '' }: KeywordBadgeProps) {
  return (
    <span
      dir={direction}
      className={`inline-block font-medium ${className}`}
      style={{ unicodeBidi: 'isolate' }}
    >
      {keyword}
    </span>
  )
}
