// Vertical list reordered by drag (pointer or keyboard via the handle) or by
// up/down buttons. Calls onReorder with the full new id order, which the
// server checks against the exact sibling set (INVALID_ORDER).
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SortableList<T extends { id: string }>({
  items,
  label,
  itemLabel,
  onReorder,
  renderItem,
  className,
}: {
  items: T[]
  label: string
  itemLabel: (item: T) => string
  onReorder: (ids: string[]) => void
  renderItem: (item: T, controls: ReactNode) => ReactNode
  className?: string
}) {
  // Local order so the list moves immediately; server data resyncs it.
  const [order, setOrder] = useState(items)
  useEffect(() => setOrder(items), [items])
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const commit = (next: T[]) => {
    setOrder(next)
    onReorder(next.map((i) => i.id))
  }
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = order.findIndex((i) => i.id === active.id)
    const to = order.findIndex((i) => i.id === over.id)
    commit(arrayMove(order, from, to))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={order.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className={className} aria-label={label}>
          {order.map((item, index) => (
            <SortableItem
              key={item.id}
              id={item.id}
              name={itemLabel(item)}
              canUp={index > 0}
              canDown={index < order.length - 1}
              onMove={(delta) => commit(arrayMove(order, index, index + delta))}
            >
              {(controls) => renderItem(item, controls)}
            </SortableItem>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

function SortableItem({
  id,
  name,
  canUp,
  canDown,
  onMove,
  children,
}: {
  id: string
  name: string
  canUp: boolean
  canDown: boolean
  onMove: (delta: number) => void
  children: (controls: ReactNode) => ReactNode
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })
  const controls = (
    <div className="flex shrink-0 items-center">
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${name}`}
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring cursor-grab rounded p-1 focus-visible:ring-2 focus-visible:outline-none active:cursor-grabbing"
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        disabled={!canUp}
        onClick={() => onMove(-1)}
        aria-label={`Move ${name} up`}
      >
        <ArrowUp className="size-3.5" aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        disabled={!canDown}
        onClick={() => onMove(1)}
        aria-label={`Move ${name} down`}
      >
        <ArrowDown className="size-3.5" aria-hidden />
      </Button>
    </div>
  )
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      {children(controls)}
    </li>
  )
}
