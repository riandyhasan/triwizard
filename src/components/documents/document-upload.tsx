import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useUploadDocument } from '@/queries/document-mutations'

const MAX = 10 * 1024 * 1024

export function DocumentUpload({
  applicationId,
}: {
  applicationId?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileType, setFileType] = useState<
    'resume' | 'cover_letter' | 'other'
  >('resume')
  const upload = useUploadDocument()

  function onPick(file: File | undefined) {
    if (!file) return
    if (file.size > MAX) {
      toast.error('File exceeds the 10 MB limit.')
      return
    }
    const fd = new FormData()
    fd.set('file', file)
    fd.set('fileType', fileType)
    if (applicationId) fd.set('applicationId', applicationId)
    upload.mutate(fd)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={fileType}
        onValueChange={(v) => setFileType(v as typeof fileType)}
      >
        <SelectTrigger className="w-40" aria-label="Document type">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="resume">Resume</SelectItem>
          <SelectItem value="cover_letter">Cover letter</SelectItem>
          <SelectItem value="other">Other</SelectItem>
        </SelectContent>
      </Select>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => onPick(e.target.files?.[0])}
      />
      <Button
        onClick={() => inputRef.current?.click()}
        disabled={upload.isPending}
      >
        <Upload className="size-4" />
        {upload.isPending ? 'Uploading…' : 'Upload PDF/DOCX'}
      </Button>
    </div>
  )
}
