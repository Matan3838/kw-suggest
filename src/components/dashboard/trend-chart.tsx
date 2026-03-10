'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface SnapshotData {
  capturedAt: string
  searchVolume: number | null
  position: number | null
}

interface TrendChartProps {
  snapshots: SnapshotData[]
  dataKey?: 'searchVolume' | 'position'
  title?: string
}

export function TrendChart({
  snapshots,
  dataKey = 'searchVolume',
  title,
}: TrendChartProps) {
  const chartData = [...snapshots]
    .sort((a, b) => a.capturedAt.localeCompare(b.capturedAt))
    .map((s) => ({
      date: new Date(s.capturedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      value: s[dataKey],
    }))

  const hasData = chartData.some((d) => d.value != null)

  if (!hasData) {
    return (
      <div className="flex h-[300px] items-center justify-center text-muted-foreground">
        No data available for chart
      </div>
    )
  }

  return (
    <div>
      {title && (
        <h3 className="mb-4 text-sm font-medium text-muted-foreground">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" fontSize={12} />
          <YAxis fontSize={12} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="value"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
