export interface TrendScore {
  growthRate: number
  isNew: boolean
  volumeCurrent: number | null
  volumePrevious: number | null
}

export function computeGrowthRate(
  currentVolume: number,
  previousVolume: number
): number {
  if (previousVolume === 0) return currentVolume > 0 ? 100 : 0
  return ((currentVolume - previousVolume) / previousVolume) * 100
}

export function isNewKeyword(firstSeenAt: Date, daysThreshold = 7): boolean {
  const now = new Date()
  const diffMs = now.getTime() - new Date(firstSeenAt).getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)
  return diffDays <= daysThreshold
}

export function formatVolume(volume: number | null | undefined): string {
  if (volume == null) return '—'
  if (volume >= 1_000_000) return `${(volume / 1_000_000).toFixed(1)}M`
  if (volume >= 1_000) return `${(volume / 1_000).toFixed(1)}K`
  return volume.toString()
}

export function formatGrowthRate(rate: number): string {
  const sign = rate > 0 ? '+' : ''
  return `${sign}${rate.toFixed(1)}%`
}
