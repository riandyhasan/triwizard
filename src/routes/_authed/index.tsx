import { useMemo, useRef } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { DateRangePicker } from '@/components/filters/date-range-picker'
import { JobTypeFilter } from '@/components/filters/job-type-filter'
import { SummaryCard } from '@/components/stats/summary-card'
import { SankeyChart } from '@/components/sankey/sankey-chart'
import { SankeyExport } from '@/components/sankey/sankey-export'
import {
  dashboardSearch,
  resolveDateRange,
  type DashboardSearch,
} from '@/lib/search-schemas'
import type { AnalyticsParams } from '@/lib/validators'
import {
  sankeyQueryOptions,
  summaryQueryOptions,
} from '@/queries/analytics'

function paramsFromSearch(s: DashboardSearch): AnalyticsParams {
  const { from, to } = resolveDateRange(s)
  return { from, to, jobType: s.jobType ?? null }
}

export const Route = createFileRoute('/_authed/')({
  validateSearch: zodValidator(dashboardSearch),
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const p = paramsFromSearch(deps)
    await Promise.all([
      context.queryClient.ensureQueryData(sankeyQueryOptions(p)),
      context.queryClient.ensureQueryData(summaryQueryOptions(p)),
    ])
  },
  component: DashboardPage,
  pendingComponent: () => (
    <div className="space-y-6">
      <Skeleton className="h-9 w-40" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-[460px] w-full" />
    </div>
  ),
})

function DashboardPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const params = useMemo(
    () => paramsFromSearch(search),
    [search.range, search.from, search.to, search.jobType],
  )
  const svgRef = useRef<SVGSVGElement>(null)

  const { data: sankey } = useSuspenseQuery(sankeyQueryOptions(params))
  const { data: summary } = useSuspenseQuery(summaryQueryOptions(params))

  const patch = (p: Partial<DashboardSearch>) =>
    navigate({ search: (prev) => ({ ...prev, ...p }) })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex flex-wrap items-end gap-2">
          <DateRangePicker
            range={search.range ?? '90d'}
            from={search.from}
            to={search.to}
            onChange={patch}
          />
          <JobTypeFilter
            value={search.jobType}
            onChange={(jobType) => patch({ jobType })}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summary.cards.map((c) => (
          <SummaryCard
            key={c.key}
            label={c.label}
            value={c.value}
            unit={'unit' in c ? c.unit : undefined}
            deltaPct={c.deltaPct}
            lowerIsBetter={'lowerIsBetter' in c ? c.lowerIsBetter : undefined}
          />
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Application pipeline</CardTitle>
          <SankeyExport svgRef={svgRef} />
        </CardHeader>
        <CardContent>
          <SankeyChart
            data={sankey}
            svgRef={svgRef}
            onNodeClick={(stage) =>
              navigate({ to: '/applications', search: { stage } })
            }
          />
          <p className="text-muted-foreground mt-2 text-xs">
            Rejection rate: {summary.rejectionRate}% · click a stage to see
            those applications
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
