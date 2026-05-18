import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function DaysInStageBadge({ since }: { since: string }) {
  const days = Math.floor(
    (Date.now() - new Date(since).getTime()) / 86_400_000,
  )
  const urgent = days > 14
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[10px]',
        urgent &&
          'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
      )}
      title={urgent ? 'No movement in over 14 days' : undefined}
    >
      {days}d in stage
    </Badge>
  )
}
