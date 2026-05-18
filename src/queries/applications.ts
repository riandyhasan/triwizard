import { queryOptions } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import type { ListApplicationsInput } from '@/lib/validators'
import { getApplication, getApplications } from '@/server/functions/applications'
import { getBoard } from '@/server/functions/board'
import { listCustomStages } from '@/server/functions/custom-stages'

export type BoardFilter = { search: string | null; tag: string | null }

export function boardQueryOptions(filter: BoardFilter) {
  return queryOptions({
    queryKey: qk.board(filter),
    queryFn: () => getBoard({ data: filter }),
  })
}

export function applicationsQueryOptions(filter: ListApplicationsInput) {
  return queryOptions({
    queryKey: qk.applications(filter),
    queryFn: () => getApplications({ data: filter }),
  })
}

export function applicationQueryOptions(id: string) {
  return queryOptions({
    queryKey: qk.application(id),
    queryFn: () => getApplication({ data: { id } }),
  })
}

export function customStagesQueryOptions() {
  return queryOptions({
    queryKey: qk.stages,
    queryFn: () => listCustomStages(),
    staleTime: 5 * 60_000,
  })
}
