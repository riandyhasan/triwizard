import { Star } from 'lucide-react'
import type { BoardCard } from '@/server/functions/board'
import { CompanyLogo } from './company-logo'
import { DaysInStageBadge } from './days-in-stage-badge'

export function KanbanCardContent({
  card,
  dragging,
}: {
  card: BoardCard
  dragging?: boolean
}) {
  return (
    <div
      className={
        'bg-card space-y-2 rounded-md border p-3 shadow-sm ' +
        (dragging ? 'rotate-1 shadow-lg' : '')
      }
    >
      <div className="flex items-start gap-2">
        <CompanyLogo company={card.company} url={card.url} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 truncate text-sm font-semibold">
            {card.company}
            {card.isFavorite ? (
              <Star className="size-3 shrink-0 fill-yellow-400 text-yellow-400" />
            ) : null}
          </p>
          <p className="text-muted-foreground truncate text-xs">
            {card.role}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-[10px]">
          {new Date(card.appliedAt).toLocaleDateString()}
        </span>
        <DaysInStageBadge since={card.stageEnteredAt} />
      </div>
    </div>
  )
}
