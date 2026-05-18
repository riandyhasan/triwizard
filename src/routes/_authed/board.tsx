import { createFileRoute } from '@tanstack/react-router'
import { KanbanSquare } from 'lucide-react'
import { EmptyState } from '@/components/feedback/empty-state'

export const Route = createFileRoute('/_authed/board')({
  component: BoardPage,
})

function BoardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Board</h1>
      <EmptyState
        icon={KanbanSquare}
        title="Kanban board coming in Phase 3"
        description="Drag-and-drop applications across pipeline stages."
      />
    </div>
  )
}
