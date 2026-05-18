import { createFileRoute } from '@tanstack/react-router'
import { ListChecks } from 'lucide-react'
import { EmptyState } from '@/components/feedback/empty-state'

export const Route = createFileRoute('/_authed/applications/')({
  component: ApplicationsPage,
})

function ApplicationsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Applications</h1>
      <EmptyState
        icon={ListChecks}
        title="Application list coming in Phase 1"
        description="Create, edit, filter and bulk-manage your job applications."
      />
    </div>
  )
}
