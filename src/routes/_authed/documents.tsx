import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { FileText } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/feedback/empty-state'
import { StorageMeter } from '@/components/documents/storage-meter'
import { DocumentUpload } from '@/components/documents/document-upload'
import { DocumentCard } from '@/components/documents/document-card'
import { documentsQueryOptions } from '@/queries/documents'

const SCOPE = { scope: 'all', applicationId: null } as const

export const Route = createFileRoute('/_authed/documents')({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(documentsQueryOptions(SCOPE)),
  component: DocumentsPage,
  pendingComponent: () => <Skeleton className="h-96 w-full" />,
})

function DocumentsPage() {
  const { data } = useSuspenseQuery(documentsQueryOptions(SCOPE))
  const [filter, setFilter] = useState<
    'all' | 'resume' | 'cover_letter' | 'other'
  >('all')

  const docs =
    filter === 'all'
      ? data.documents
      : data.documents.filter((d) => d.fileType === filter)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Documents</h1>
        <DocumentUpload />
      </div>

      <div className="max-w-md">
        <StorageMeter used={data.storageUsed} quota={data.quota} />
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={filter}
          onValueChange={(v) => setFilter(v as typeof filter)}
        >
          <SelectTrigger className="w-44" aria-label="Filter by type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All documents</SelectItem>
            <SelectItem value="resume">Resumes</SelectItem>
            <SelectItem value="cover_letter">Cover letters</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {docs.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents yet"
          description="Upload a resume or cover letter (PDF or DOCX, up to 10 MB)."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((d) => (
            <DocumentCard key={d.id} doc={d} />
          ))}
        </div>
      )}
    </div>
  )
}
