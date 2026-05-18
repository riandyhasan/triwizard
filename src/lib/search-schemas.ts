// Zod schemas for validated URL search params, wired into routes via
// @tanstack/zod-adapter's zodValidator.
import { z } from 'zod'
import { JOB_TYPES, STAGES } from '@/lib/pipeline'

export const redirectSearch = z.object({
  redirect: z.string().optional(),
})

export const RANGE_PRESETS = [
  '30d',
  '90d',
  '6mo',
  '1yr',
  'all',
  'custom',
] as const
export type RangePreset = (typeof RANGE_PRESETS)[number]

const dateRangeShape = {
  range: z.enum(RANGE_PRESETS).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
}

export const dashboardSearch = z.object({
  ...dateRangeShape,
  jobType: z.enum(JOB_TYPES).optional(),
  stage: z.enum(STAGES).optional(),
})

export const analyticsSearch = z.object({
  ...dateRangeShape,
  jobType: z.enum(JOB_TYPES).optional(),
  granularity: z.enum(['weekly', 'monthly']).optional(),
})

export type DashboardSearch = z.infer<typeof dashboardSearch>
export type AnalyticsSearch = z.infer<typeof analyticsSearch>

// Resolve a range preset (+ optional custom from/to strings) into a
// concrete [from, to] window. 'all' → both null (no date filter).
export function resolveDateRange(s: {
  range?: RangePreset
  from?: string
  to?: string
}): { from: Date | null; to: Date | null } {
  const preset = s.range ?? '90d'
  if (preset === 'all') return { from: null, to: null }
  if (preset === 'custom') {
    return {
      from: s.from ? new Date(s.from) : null,
      to: s.to ? new Date(s.to) : null,
    }
  }
  const days = { '30d': 30, '90d': 90, '6mo': 182, '1yr': 365 }[preset]
  const from = new Date()
  from.setDate(from.getDate() - days)
  // Zero the time so the resolved value (and thus the query key) is stable
  // across renders within the same day — otherwise useSuspenseQuery sees a
  // new key every render and loops forever during SSR.
  from.setHours(0, 0, 0, 0)
  return { from, to: null }
}

// All fields optional at the input level so navigating to /applications
// never requires a search object. Runtime defaults are applied by
// resolveAppsList() below.
export const appsListSearch = z.object({
  page: z.coerce.number().int().min(1).optional().catch(undefined),
  pageSize: z.coerce.number().int().min(10).max(100).optional().catch(undefined),
  sortBy: z
    .enum(['appliedAt', 'company', 'role', 'currentStage', 'updatedAt'])
    .optional(),
  sortDir: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
  stage: z.enum(STAGES).optional(),
  jobType: z.enum(JOB_TYPES).optional(),
  tag: z.string().optional(),
  favoritesOnly: z.boolean().optional(),
  view: z.enum(['active', 'trash']).optional(),
})

export type AppsListSearch = z.infer<typeof appsListSearch>

export type ResolvedAppsList = {
  page: number
  pageSize: number
  sortBy: 'appliedAt' | 'company' | 'role' | 'currentStage' | 'updatedAt'
  sortDir: 'asc' | 'desc'
  search?: string
  stage?: (typeof STAGES)[number]
  jobType?: (typeof JOB_TYPES)[number]
  tag?: string
  favoritesOnly?: boolean
  view: 'active' | 'trash'
}

export function resolveAppsList(s: AppsListSearch): ResolvedAppsList {
  return {
    page: s.page ?? 1,
    pageSize: s.pageSize ?? 25,
    sortBy: s.sortBy ?? 'appliedAt',
    sortDir: s.sortDir ?? 'desc',
    search: s.search,
    stage: s.stage,
    jobType: s.jobType,
    tag: s.tag,
    favoritesOnly: s.favoritesOnly,
    view: s.view ?? 'active',
  }
}

export const boardSearch = z.object({
  q: z.string().optional(),
  tag: z.string().optional(),
  collapsed: z.array(z.enum(STAGES)).optional(),
})
