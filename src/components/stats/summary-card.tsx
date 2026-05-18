import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { TrendBadge } from './trend-badge'

export function SummaryCard({
  label,
  value,
  unit,
  deltaPct,
  lowerIsBetter,
}: {
  label: string
  value: number | null
  unit?: string
  deltaPct: number | null
  lowerIsBetter?: boolean
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="text-muted-foreground text-sm font-medium">{label}</p>
      </CardHeader>
      <CardContent className="space-y-1">
        <p className="text-3xl font-bold tabular-nums">
          {value == null ? '—' : value.toLocaleString()}
          {unit && value != null ? (
            <span className="text-muted-foreground ml-1 text-base font-normal">
              {unit}
            </span>
          ) : null}
        </p>
        <TrendBadge deltaPct={deltaPct} lowerIsBetter={lowerIsBetter} />
      </CardContent>
    </Card>
  )
}
