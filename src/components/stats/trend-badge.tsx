import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TrendBadge({
  deltaPct,
  lowerIsBetter,
}: {
  deltaPct: number | null
  lowerIsBetter?: boolean
}) {
  if (deltaPct == null) {
    return (
      <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
        <Minus className="size-3" />
        no prior data
      </span>
    )
  }
  const up = deltaPct > 0
  const flat = deltaPct === 0
  const good = flat ? true : lowerIsBetter ? !up : up
  const Icon = flat ? Minus : up ? ArrowUp : ArrowDown
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium',
        flat
          ? 'text-muted-foreground'
          : good
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-red-600 dark:text-red-400',
      )}
    >
      <Icon className="size-3" />
      {Math.abs(deltaPct)}% vs prior
    </span>
  )
}
