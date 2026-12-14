// Clickable Topic Status chip (FR-LRN-3): opens a menu of the four statuses.
import { ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { TOPIC_STATUSES, TOPIC_STATUS_LABELS } from '@/lib/learning'
import type { TopicStatus } from '@/lib/learning'
import { cn } from '@/lib/utils'

export const STATUS_CLASS: Record<TopicStatus, string> = {
  not_started: 'bg-muted text-muted-foreground',
  learning: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  done: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  skipped: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 line-through',
}

export function StatusBadge({ status }: { status: TopicStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        STATUS_CLASS[status],
      )}
    >
      {TOPIC_STATUS_LABELS[status]}
    </span>
  )
}

export function TopicStatusChip({
  status,
  onChange,
  topicTitle,
}: {
  status: TopicStatus
  onChange: (s: TopicStatus) => void
  topicTitle: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Status of ${topicTitle}: ${TOPIC_STATUS_LABELS[status]}. Change status`}
        className={cn(
          'focus-visible:ring-ring inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none',
          STATUS_CLASS[status],
        )}
      >
        {TOPIC_STATUS_LABELS[status]}
        <ChevronDown className="size-3" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup
          value={status}
          onValueChange={(v) => onChange(v as TopicStatus)}
        >
          {TOPIC_STATUSES.map((s) => (
            <DropdownMenuRadioItem key={s} value={s}>
              {TOPIC_STATUS_LABELS[s]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
