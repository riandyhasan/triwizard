import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  attachDocument,
  deleteDocument,
  uploadDocument,
} from '@/server/functions/documents'

const ERR: Record<string, string> = {
  FILE_TOO_LARGE: 'File exceeds the 10 MB limit.',
  UNSUPPORTED_TYPE: 'Only PDF and DOCX files are allowed.',
  QUOTA_EXCEEDED: 'You have reached the 500 MB storage limit.',
  NOT_FOUND: 'Not found.',
  NO_FILE: 'No file selected.',
  UNAUTHORIZED: 'Your session expired. Please sign in again.',
}
function msg(e: unknown) {
  const raw = e instanceof Error ? e.message : String(e)
  return ERR[raw] ?? raw ?? 'Something went wrong.'
}

function useInvalidateDocs() {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['documents'] })
    qc.invalidateQueries({ queryKey: ['applications', 'detail'] })
  }
}

export function useUploadDocument() {
  const invalidate = useInvalidateDocs()
  return useMutation({
    mutationFn: (formData: FormData) =>
      uploadDocument({ data: formData }),
    onSuccess: () => {
      invalidate()
      toast.success('Document uploaded')
    },
    onError: (e) => toast.error(msg(e)),
  })
}

export function useDeleteDocument() {
  const invalidate = useInvalidateDocs()
  return useMutation({
    mutationFn: (id: string) => deleteDocument({ data: { id } }),
    onSuccess: () => {
      invalidate()
      toast.success('Document deleted')
    },
    onError: (e) => toast.error(msg(e)),
  })
}

export function useAttachDocument() {
  const invalidate = useInvalidateDocs()
  return useMutation({
    mutationFn: (v: { documentId: string; applicationId: string }) =>
      attachDocument({ data: v }),
    onSuccess: () => {
      invalidate()
      toast.success('Attached to application')
    },
    onError: (e) => toast.error(msg(e)),
  })
}
