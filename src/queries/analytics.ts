import { queryOptions } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import type {
  AnalyticsBundleParams,
  AnalyticsParams,
} from '@/lib/validators'
import {
  getAnalytics,
  getSankeyData,
  getSummaryCards,
} from '@/server/functions/analytics'

// Stable, serializable key (Date → ISO).
function keyOf(p: AnalyticsParams) {
  return {
    from: p.from ? p.from.toISOString() : null,
    to: p.to ? p.to.toISOString() : null,
    jobType: p.jobType ?? null,
  }
}

export function sankeyQueryOptions(params: AnalyticsParams) {
  return queryOptions({
    queryKey: qk.sankey(keyOf(params)),
    queryFn: () => getSankeyData({ data: params }),
    staleTime: 60_000,
  })
}

export function summaryQueryOptions(params: AnalyticsParams) {
  return queryOptions({
    queryKey: qk.summary(keyOf(params)),
    queryFn: () => getSummaryCards({ data: params }),
    staleTime: 60_000,
  })
}

export function analyticsQueryOptions(params: AnalyticsBundleParams) {
  return queryOptions({
    queryKey: qk.analytics({ ...keyOf(params), g: params.granularity }),
    queryFn: () => getAnalytics({ data: params }),
    staleTime: 60_000,
  })
}
