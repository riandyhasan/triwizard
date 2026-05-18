import { createFileRoute } from '@tanstack/react-router'
import { FileText } from 'lucide-react'
import { EmptyState } from '@/components/feedback/empty-state'

export const Route = createFileRoute('/_authed/applications/$applicationId')({
  component: ApplicationDetailPage,
})

function ApplicationDetailPage() {
  const { applicationId } = Route.useParams()
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Application</h1>
      <EmptyState
        icon={FileText}
        title="Application detail coming in Phase 1"
        description={`Detail + stage timeline for ${applicationId}.`}
      />
    </div>
  )
}
