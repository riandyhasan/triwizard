import { queryOptions } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import { getDocuments } from '@/server/functions/documents'

export type DocScope = {
  scope: 'all' | 'global' | 'application'
  applicationId: string | null
}

export function documentsQueryOptions(s: DocScope) {
  return queryOptions({
    queryKey: qk.documents(s),
    queryFn: () => getDocuments({ data: s }),
  })
}
