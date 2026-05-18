import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { qk } from '@/lib/query-keys'
import type { BoardCard } from '@/server/functions/board'
import type { BoardFilter } from '@/queries/applications'
import type { Stage } from '@/lib/pipeline'
import {
  bulkUpdateStage,
  createApplication,
  deleteApplication,
  restoreApplication,
  setTags,
  toggleFavorite,
  transitionStage,
  updateApplication,
} from '@/server/functions/applications'
import type {
  CreateApplicationInput,
  TransitionStageInput,
  UpdateApplicationInput,
} from '@/lib/validators'

const ERR: Record<string, string> = {
  NOT_FOUND: 'Application not found.',
  NOT_RESTORABLE: 'This application is outside the 30-day recovery window.',
  ILLEGAL_TRANSITION: 'That stage transition is not allowed.',
  UNAUTHORIZED: 'Your session expired. Please sign in again.',
}

function message(e: unknown) {
  const raw = e instanceof Error ? e.message : String(e)
  return ERR[raw] ?? raw ?? 'Something went wrong.'
}

// Broadly invalidate everything derived from applications (lists, board,
// charts) — predicate-free prefix invalidation.
function useInvalidateAll() {
  const qc = useQueryClient()
  return () => {
    for (const key of [
      'applications',
      'board',
      'sankey',
      'summary',
      'analytics',
    ]) {
      qc.invalidateQueries({ queryKey: [key] })
    }
  }
}

export function useCreateApplication() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (data: CreateApplicationInput) => createApplication({ data }),
    onSuccess: () => {
      invalidate()
      toast.success('Application created')
    },
    onError: (e) => toast.error(message(e)),
  })
}

export function useUpdateApplication() {
  const qc = useQueryClient()
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (data: UpdateApplicationInput) => updateApplication({ data }),
    onSuccess: (row) => {
      invalidate()
      if (row) qc.invalidateQueries({ queryKey: ['applications', 'detail', row.id] })
      toast.success('Application updated')
    },
    onError: (e) => toast.error(message(e)),
  })
}

export function useDeleteApplication() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (id: string) => deleteApplication({ data: { id } }),
    onSuccess: () => {
      invalidate()
      toast.success('Moved to trash (recoverable for 30 days)')
    },
    onError: (e) => toast.error(message(e)),
  })
}

export function useRestoreApplication() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (id: string) => restoreApplication({ data: { id } }),
    onSuccess: () => {
      invalidate()
      toast.success('Application restored')
    },
    onError: (e) => toast.error(message(e)),
  })
}

export function useToggleFavorite() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (v: { id: string; isFavorite: boolean }) =>
      toggleFavorite({ data: v }),
    onSuccess: () => invalidate(),
    onError: (e) => toast.error(message(e)),
  })
}

export function useSetTags() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (v: { id: string; tags: Array<string> }) =>
      setTags({ data: v }),
    onSuccess: () => {
      invalidate()
      toast.success('Tags updated')
    },
    onError: (e) => toast.error(message(e)),
  })
}

export function useTransitionStage() {
  const qc = useQueryClient()
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (data: TransitionStageInput) => transitionStage({ data }),
    onSuccess: (row) => {
      invalidate()
      if (row)
        qc.invalidateQueries({ queryKey: ['applications', 'detail', row.id] })
      toast.success('Stage updated')
    },
    onError: (e) => toast.error(message(e)),
  })
}

// Optimistic Kanban move: updates the board cache instantly, rolls back
// + toasts on failure (meets NFR-3 ≤100ms perceived).
export function useKanbanMove(filter: BoardFilter) {
  const qc = useQueryClient()
  const key = qk.board(filter)
  return useMutation({
    mutationFn: (v: { applicationId: string; toStage: Stage }) =>
      transitionStage({ data: v }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: key })
      const prev = qc.getQueryData<Array<BoardCard>>(key)
      qc.setQueryData<Array<BoardCard>>(key, (old) =>
        (old ?? []).map((c) =>
          c.id === v.applicationId
            ? {
                ...c,
                currentStage: v.toStage,
                stageEnteredAt: new Date().toISOString(),
              }
            : c,
        ),
      )
      return { prev }
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(key, ctx.prev)
      toast.error(message(e))
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['board'] })
      qc.invalidateQueries({ queryKey: ['sankey'] })
      qc.invalidateQueries({ queryKey: ['summary'] })
      qc.invalidateQueries({ queryKey: ['analytics'] })
    },
  })
}

export function useBulkUpdateStage() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (v: {
      ids: Array<string>
      toStage: TransitionStageInput['toStage']
    }) => bulkUpdateStage({ data: { ids: v.ids, toStage: v.toStage! } }),
    onSuccess: (r) => {
      invalidate()
      toast.success(`Updated ${r.updated} application(s)`)
    },
    onError: (e) => toast.error(message(e)),
  })
}
