import { useRef } from 'react'
import { useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useVirtualizer } from '@tanstack/react-virtual'
import { ChevronDown, ChevronRight } from 'lucide-react'
import type { BoardCard } from '@/server/functions/board'
import { STAGE_COLOR, STAGE_LABEL, type Stage } from '@/lib/pipeline'
import { KanbanCard } from './kanban-card'

const VIRTUALIZE_THRESHOLD = 50

export function KanbanColumn({
  stage,
  cards,
  collapsed,
  onToggleCollapse,
}: {
  stage: Stage
  cards: Array<BoardCard>
  collapsed: boolean
  onToggleCollapse: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage,
    data: { type: 'column', stage },
  })
  const scrollRef = useRef<HTMLDivElement>(null)
  const ids = cards.map((c) => c.id)

  const virtualizer = useVirtualizer({
    count: cards.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 96,
    overscan: 6,
    enabled: cards.length > VIRTUALIZE_THRESHOLD,
  })

  if (collapsed) {
    return (
      <div className="bg-muted/40 flex w-12 shrink-0 flex-col items-center gap-2 rounded-lg border p-2">
        <button
          onClick={onToggleCollapse}
          aria-label={`Expand ${STAGE_LABEL[stage]} column`}
          className="text-muted-foreground hover:text-foreground"
        >
          <ChevronRight className="size-4" />
        </button>
        <span
          className="text-muted-foreground text-xs font-medium whitespace-nowrap [writing-mode:vertical-rl]"
        >
          {STAGE_LABEL[stage]} ({cards.length})
        </span>
      </div>
    )
  }

  const virtual = cards.length > VIRTUALIZE_THRESHOLD

  return (
    <div className="bg-muted/40 flex w-72 shrink-0 snap-start flex-col rounded-lg border">
      <div className="flex items-center justify-between gap-2 border-b p-3">
        <div className="flex items-center gap-2">
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: STAGE_COLOR[stage] }}
          />
          <h2 className="text-sm font-semibold">{STAGE_LABEL[stage]}</h2>
          <span className="text-muted-foreground text-xs">
            {cards.length}
          </span>
        </div>
        <button
          onClick={onToggleCollapse}
          aria-label={`Collapse ${STAGE_LABEL[stage]} column`}
          className="text-muted-foreground hover:text-foreground"
        >
          <ChevronDown className="size-4" />
        </button>
      </div>

      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div
          ref={(node) => {
            setNodeRef(node)
            scrollRef.current = node
          }}
          className={
            'max-h-[calc(100vh-220px)] flex-1 space-y-2 overflow-y-auto p-2 ' +
            (isOver ? 'bg-accent/40' : '')
          }
        >
          {cards.length === 0 ? (
            <p className="text-muted-foreground p-4 text-center text-xs">
              Drop here
            </p>
          ) : virtual ? (
            <div
              style={{
                height: virtualizer.getTotalSize(),
                position: 'relative',
              }}
            >
              {virtualizer.getVirtualItems().map((vi) => (
                <div
                  key={cards[vi.index].id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${vi.start}px)`,
                    paddingBottom: 8,
                  }}
                >
                  <KanbanCard card={cards[vi.index]} />
                </div>
              ))}
            </div>
          ) : (
            cards.map((c) => <KanbanCard key={c.id} card={c} />)
          )}
        </div>
      </SortableContext>
    </div>
  )
}
