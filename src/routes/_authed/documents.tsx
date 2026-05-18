import { createFileRoute } from '@tanstack/react-router'
import { FileText } from 'lucide-react'
import { EmptyState } from '@/components/feedback/empty-state'

export const Route = createFileRoute('/_authed/documents')({
  component: DocumentsPage,
})

function DocumentsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Documents</h1>
      <EmptyState
        icon={FileText}
        title="Document library coming in Phase 5"
        description="Upload and manage resumes and cover letters."
      />
    </div>
  )
}
