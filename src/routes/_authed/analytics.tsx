import { useMemo } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { DateRangePicker } from '@/components/filters/date-range-picker'
import { JobTypeFilter } from '@/components/filters/job-type-filter'
import { ChartTile } from '@/components/charts/chart-tile'
import { ClientOnly } from '@/components/charts/client-only'
import { ActivityHeatmap } from '@/components/charts/activity-heatmap'
import {
  AppsOverTime,
  AvgTimePerStage,
  ConversionFunnel,
  OfferRateTrend,
  ResponseRateByType,
  TopCompanies,
} from '@/components/charts/analytics-charts'
import {
  analyticsSearch,
  resolveDateRange,
  type AnalyticsSearch,
} from '@/lib/search-schemas'
import { STAGE_LABEL } from '@/lib/pipeline'
import type { AnalyticsBundleParams } from '@/lib/validators'
import { analyticsQueryOptions } from '@/queries/analytics'

function paramsOf(s: AnalyticsSearch): AnalyticsBundleParams {
  const { from, to } = resolveDateRange(s)
  return {
    from,
    to,
    jobType: s.jobType ?? null,
    granularity: s.granularity ?? 'weekly',
  }
}

export const Route = createFileRoute('/_authed/analytics')({
  validateSearch: zodValidator(analyticsSearch),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      analyticsQueryOptions(paramsOf(deps)),
    ),
  component: AnalyticsPage,
  pendingComponent: () => (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-72" />
      ))}
    </div>
  ),
})

function AnalyticsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const params = useMemo(
    () => paramsOf(search),
    [search.range, search.from, search.to, search.jobType, search.granularity],
  )
  const { data } = useSuspenseQuery(analyticsQueryOptions(params))

  const patch = (p: Partial<AnalyticsSearch>) =>
    navigate({ search: (prev) => ({ ...prev, ...p }) })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold">Analytics</h1>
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
          <Select
            value={search.granularity ?? 'weekly'}
            onValueChange={(v) =>
              patch({ granularity: v as AnalyticsSearch['granularity'] })
            }
          >
            <SelectTrigger className="w-32" aria-label="Granularity">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ChartTile
          title="Conversion funnel"
          csvName="funnel.csv"
          csvRows={data.funnel.map((d) => ({
            stage: STAGE_LABEL[d.stage],
            count: d.count,
          }))}
        >
          <ClientOnly>
            <ConversionFunnel data={data.funnel} />
          </ClientOnly>
        </ChartTile>

        <ChartTile
          title="Applications over time"
          csvName="applications-over-time.csv"
          csvRows={data.overTime}
        >
          <ClientOnly>
            <AppsOverTime data={data.overTime} />
          </ClientOnly>
        </ChartTile>

        <ChartTile
          title="Avg time per stage (days)"
          csvName="avg-time-per-stage.csv"
          csvRows={data.avgTimePerStage.map((d) => ({
            stage: STAGE_LABEL[d.stage],
            avgDays: d.avgDays,
          }))}
        >
          <ClientOnly>
            <AvgTimePerStage data={data.avgTimePerStage} />
          </ClientOnly>
        </ChartTile>

        <ChartTile
          title="Top companies"
          csvName="top-companies.csv"
          csvRows={data.topCompanies}
        >
          <ClientOnly>
            <TopCompanies data={data.topCompanies} />
          </ClientOnly>
        </ChartTile>

        <ChartTile
          title="Response rate by job type"
          csvName="response-rate.csv"
          csvRows={data.responseRateByType}
        >
          <ClientOnly>
            <ResponseRateByType data={data.responseRateByType} />
          </ClientOnly>
        </ChartTile>

        <ChartTile
          title="Offer rate trend"
          csvName="offer-rate-trend.csv"
          csvRows={data.offerRateTrend}
        >
          <ClientOnly>
            <OfferRateTrend data={data.offerRateTrend} />
          </ClientOnly>
        </ChartTile>

        <div className="md:col-span-2">
          <ChartTile
            title="Activity heatmap"
            csvName="activity.csv"
            csvRows={data.heatmap}
          >
            <ClientOnly height={140}>
              <ActivityHeatmap data={data.heatmap} />
            </ClientOnly>
          </ChartTile>
        </div>
      </div>
    </div>
  )
}
