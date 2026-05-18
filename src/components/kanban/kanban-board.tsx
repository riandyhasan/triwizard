import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { toast } from 'sonner'
import type { BoardCard } from '@/server/functions/board'
import {
  ALLOWED_TRANSITIONS,
  STAGES,
  STAGE_LABEL,
  type Stage,
} from '@/lib/pipeline'
import type { BoardFilter } from '@/queries/applications'
import { useKanbanMove } from '@/queries/application-mutations'
import { KanbanColumn } from './kanban-column'
import { KanbanCardContent } from './kanban-card-content'

export function KanbanBoard({
  cards,
  filter,
  collapsed,
  onToggleCollapse,
}: {
  cards: Array<BoardCard>
  filter: BoardFilter
  collapsed: Array<Stage>
  onToggleCollapse: (stage: Stage) => void
}) {
  const move = useKanbanMove(filter)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const byStage = useMemo(() => {
    const m = new Map<Stage, Array<BoardCard>>()
    for (const s of STAGES) m.set(s, [])
    for (const c of cards) m.get(c.currentStage)?.push(c)
    return m
  }, [cards])

  const activeCard = cards.find((c) => c.id === activeId) ?? null
  const collapsedSet = new Set(collapsed)

  function onDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id))
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null)
    const { active, over } = e
    if (!over) return
    const card = cards.find((c) => c.id === String(active.id))
    if (!card) return

    const overData = over.data.current as
      | { type?: string; stage?: Stage }
      | undefined
    const target: Stage =
      overData?.type === 'column'
        ? (over.id as Stage)
        : (overData?.stage ?? card.currentStage)

    if (target === card.currentStage) return

    const allowed = ALLOWED_TRANSITIONS[card.currentStage]
    if (!allowed.includes(target)) {
      toast.info(
        `Can't move ${STAGE_LABEL[card.currentStage]} → ${STAGE_LABEL[target]}`,
      )
      return
    }
    move.mutate({ applicationId: card.id, toStage: target })
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) =>
            `Picked up application ${String(active.id)}`,
          onDragOver: ({ over }) =>
            over ? `Over ${String(over.id)}` : 'Not over a column',
          onDragEnd: ({ over }) =>
            over ? `Dropped on ${String(over.id)}` : 'Cancelled',
          onDragCancel: () => 'Move cancelled',
        },
      }}
    >
      <div className="flex snap-x gap-3 overflow-x-auto pb-4">
        {STAGES.map((stage) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            cards={byStage.get(stage) ?? []}
            collapsed={collapsedSet.has(stage)}
            onToggleCollapse={() => onToggleCollapse(stage)}
          />
        ))}
      </div>
      {mounted
        ? createPortal(
            <DragOverlay>
              {activeCard ? (
                <KanbanCardContent card={activeCard} dragging />
              ) : null}
            </DragOverlay>,
            document.body,
          )
        : null}
    </DndContext>
  )
}
