import { useState } from 'react'
import { Download, Eye, FileText, Link2, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useDeleteDocument } from '@/queries/document-mutations'
import { AttachDocumentDialog } from './attach-document-dialog'

type Doc = {
  id: string
  fileName: string
  fileType: 'resume' | 'cover_letter' | 'other'
  mimeType: string
  fileSize: number
  applicationId: string | null
  uploadedAt: string | Date
}

const TYPE_LABEL = {
  resume: 'Resume',
  cover_letter: 'Cover letter',
  other: 'Other',
}

function size(n: number) {
  return n < 1024 * 1024
    ? `${Math.round(n / 1024)} KB`
    : `${(n / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentCard({ doc }: { doc: Doc }) {
  const [preview, setPreview] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const del = useDeleteDocument()
  const href = `/api/documents/${doc.id}`
  const isPdf = doc.mimeType === 'application/pdf'

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start gap-2">
          <FileText className="text-muted-foreground size-5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium" title={doc.fileName}>
              {doc.fileName}
            </p>
            <p className="text-muted-foreground text-xs">
              {size(doc.fileSize)} ·{' '}
              {new Date(doc.uploadedAt).toLocaleDateString()}
            </p>
          </div>
          <Badge variant="secondary">{TYPE_LABEL[doc.fileType]}</Badge>
        </div>
        <div className="flex flex-wrap gap-1">
          {isPdf ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPreview(true)}
            >
              <Eye className="size-4" />
              Preview
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" asChild>
            <a href={href} download={doc.fileName}>
              <Download className="size-4" />
              Download
            </a>
          </Button>
          {doc.applicationId == null ? (
            <AttachDocumentDialog
              documentId={doc.id}
              trigger={
                <Button variant="ghost" size="sm">
                  <Link2 className="size-4" />
                  Attach
                </Button>
              }
            />
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() => setConfirm(true)}
          >
            <Trash2 className="size-4" />
            Delete
          </Button>
        </div>
      </CardContent>

      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="h-[85vh] sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle className="truncate">{doc.fileName}</DialogTitle>
          </DialogHeader>
          <iframe
            src={href}
            title={doc.fileName}
            className="h-full w-full rounded border"
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this document?</AlertDialogTitle>
            <AlertDialogDescription>
              {doc.fileName} will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                del.mutate(doc.id)
                setConfirm(false)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
