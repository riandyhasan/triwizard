import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useNavigate } from '@tanstack/react-router'
import type { BoardCard } from '@/server/functions/board'
import { KanbanCardContent } from './kanban-card-content'

export function KanbanCard({ card }: { card: BoardCard }) {
  const navigate = useNavigate()
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { stage: card.currentStage, type: 'card' },
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }}
      {...attributes}
      {...listeners}
      role="button"
      tabIndex={0}
      aria-roledescription="Draggable application card"
      className="cursor-grab focus-visible:ring-ring rounded-md focus-visible:ring-2 focus-visible:outline-none active:cursor-grabbing"
      onClick={() => {
        if (!isDragging)
          navigate({
            to: '/applications/$applicationId',
            params: { applicationId: card.id },
          })
      }}
    >
      <KanbanCardContent card={card} />
    </div>
  )
}
