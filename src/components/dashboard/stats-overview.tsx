import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface StatsOverviewProps {
  totalKeywords: number
  newThisWeek: number
  totalSnapshots: number
  lastRunStatus: string | null
  lastRunDate: Date | null
}

export function StatsOverview({
  totalKeywords,
  newThisWeek,
  totalSnapshots,
  lastRunStatus,
  lastRunDate,
}: StatsOverviewProps) {
  const stats = [
    { label: 'Total Keywords', value: totalKeywords.toLocaleString() },
    { label: 'New This Week', value: newThisWeek.toLocaleString() },
    { label: 'Total Snapshots', value: totalSnapshots.toLocaleString() },
    {
      label: 'Last Scrape',
      value: lastRunDate
        ? new Date(lastRunDate).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Never',
      subtitle: lastRunStatus,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            {'subtitle' in stat && stat.subtitle && (
              <p className="text-xs text-muted-foreground mt-1">
                Status: {stat.subtitle}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
