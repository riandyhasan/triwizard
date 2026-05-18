import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getApplicationOptions } from '@/server/functions/applications'
import { useAttachDocument } from '@/queries/document-mutations'

export function AttachDocumentDialog({
  documentId,
  trigger,
}: {
  documentId: string
  trigger: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [appId, setAppId] = useState<string>('')
  const attach = useAttachDocument()
  const { data: options } = useQuery({
    queryKey: ['applicationOptions'],
    queryFn: () => getApplicationOptions(),
    enabled: open,
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Attach to application</DialogTitle>
          <DialogDescription>
            Link this document to one of your applications.
          </DialogDescription>
        </DialogHeader>
        <Select value={appId} onValueChange={setAppId}>
          <SelectTrigger aria-label="Application">
            <SelectValue placeholder="Select an application…" />
          </SelectTrigger>
          <SelectContent>
            {(options ?? []).map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.company} — {o.role}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex justify-end">
          <Button
            disabled={!appId || attach.isPending}
            onClick={() =>
              attach.mutate(
                { documentId, applicationId: appId },
                { onSuccess: () => setOpen(false) },
              )
            }
          >
            Attach
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
