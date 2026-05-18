// Zod schemas for validated URL search params, wired into routes via
// @tanstack/zod-adapter's zodValidator.
import { z } from 'zod'
import { JOB_TYPES, STAGES } from '@/lib/pipeline'

export const redirectSearch = z.object({
  redirect: z.string().optional(),
})

export const dateRangeSearch = z.object({
  range: z
    .enum(['30d', '90d', '6mo', '1yr', 'all', 'custom'])
    .default('90d'),
  from: z.string().optional(),
  to: z.string().optional(),
})

export const jobTypeSearch = z.object({
  jobType: z.array(z.enum(JOB_TYPES)).default([]),
})

export const dashboardSearch = z.object({
  ...dateRangeSearch.shape,
  ...jobTypeSearch.shape,
  stage: z.enum(STAGES).optional(),
})

export const analyticsSearch = z.object({
  ...dateRangeSearch.shape,
  ...jobTypeSearch.shape,
  granularity: z.enum(['weekly', 'monthly']).default('weekly'),
})

export const appsListSearch = z.object({
  page: z.number().int().min(1).catch(1),
  pageSize: z.number().int().min(10).max(100).catch(25),
  sort: z
    .enum(['appliedAt', 'company', 'role', 'currentStage', 'updatedAt'])
    .default('appliedAt'),
  dir: z.enum(['asc', 'desc']).default('desc'),
  q: z.string().optional(),
  stage: z.enum(STAGES).optional(),
  jobType: z.array(z.enum(JOB_TYPES)).default([]),
  view: z.enum(['active', 'trash']).default('active'),
})

export const boardSearch = z.object({
  q: z.string().optional(),
  tag: z.string().optional(),
  collapsed: z.array(z.enum(STAGES)).default([]),
})
