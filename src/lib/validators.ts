// Shared Zod schemas (client + server). Zod v4 idioms.
import { z } from 'zod'
import { JOB_TYPES, STAGES } from '@/lib/pipeline'

/* ------------------------------- Auth ---------------------------------- */

export const emailSchema = z.email('Enter a valid email address')

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long')

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
})

export const registerSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(120),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({ email: emailSchema })

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>

/* --------------------- Application domain ------------------------------ */

export const stageSchema = z.enum(STAGES)
export const jobTypeSchema = z.enum(JOB_TYPES)

// Strict API payload schema — input type == output type so client (RPC)
// and server validator agree. The form layer (string inputs) converts via
// toCreatePayload below before calling the server function.
const applicationPayloadShape = {
  company: z.string().min(1, 'Company is required').max(200),
  role: z.string().min(1, 'Role is required').max(200),
  url: z.string().max(2000).nullable(),
  jobType: jobTypeSchema,
  location: z.string().max(200).nullable(),
  salaryMin: z.number().int().nonnegative().nullable(),
  salaryMax: z.number().int().nonnegative().nullable(),
  tags: z.array(z.string().min(1).max(40)).max(20),
  notes: z.string().max(10_000).nullable(),
  appliedAt: z.date(),
}

export const createApplicationSchema = z
  .object(applicationPayloadShape)
  .refine(
    (d) =>
      d.salaryMin == null ||
      d.salaryMax == null ||
      d.salaryMax >= d.salaryMin,
    { message: 'Max salary must be ≥ min salary', path: ['salaryMax'] },
  )

export const updateApplicationSchema = z.object({
  id: z.uuid(),
  patch: z
    .object({ ...applicationPayloadShape, isFavorite: z.boolean() })
    .partial(),
})

export const idParamSchema = z.object({ id: z.uuid() })

export const toggleFavoriteSchema = z.object({
  id: z.uuid(),
  isFavorite: z.boolean(),
})

export const setTagsSchema = z.object({
  id: z.uuid(),
  tags: z.array(z.string().min(1).max(40)).max(20),
})

export const transitionStageSchema = z
  .object({
    applicationId: z.uuid(),
    toStage: stageSchema.optional(),
    toCustomStageId: z.uuid().optional(),
    notes: z.string().max(2000).optional(),
    transitionedAt: z.coerce.date().optional(),
  })
  .refine((d) => !!d.toStage !== !!d.toCustomStageId, {
    message: 'Provide exactly one of toStage or toCustomStageId',
  })

export const bulkUpdateStageSchema = z.object({
  ids: z.array(z.uuid()).min(1).max(200),
  toStage: stageSchema,
  notes: z.string().max(2000).optional(),
})

// Analytics/Sankey server inputs. Strict (input == output) so the RPC
// client type matches the server validator. from/to are nullable Dates.
export const analyticsParamsSchema = z.object({
  from: z.date().nullable(),
  to: z.date().nullable(),
  jobType: jobTypeSchema.nullable(),
})

export type AnalyticsParams = z.infer<typeof analyticsParamsSchema>

export const analyticsBundleSchema = z.object({
  from: z.date().nullable(),
  to: z.date().nullable(),
  jobType: jobTypeSchema.nullable(),
  granularity: z.enum(['weekly', 'monthly']),
})

export type AnalyticsBundleParams = z.infer<typeof analyticsBundleSchema>

export const listApplicationsSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(25),
  stage: stageSchema.optional(),
  jobType: jobTypeSchema.optional(),
  tag: z.string().max(40).optional(),
  search: z.string().max(200).optional(),
  favoritesOnly: z.boolean().optional(),
  sortBy: z
    .enum(['appliedAt', 'company', 'role', 'currentStage', 'updatedAt'])
    .default('appliedAt'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
  view: z.enum(['active', 'trash']).default('active'),
})

export const FILE_TYPES = ['resume', 'cover_letter', 'other'] as const

export const getDocumentsSchema = z.object({
  applicationId: z.uuid().nullable(),
  scope: z.enum(['all', 'global', 'application']),
})

export const attachDocumentSchema = z.object({
  documentId: z.uuid(),
  applicationId: z.uuid(),
})

export const customStageSchema = z.object({
  name: z.string().min(1).max(60),
  anchorAfterStage: stageSchema,
  isTerminal: z.boolean().default(false),
})

// Form-facing schema: every field is a string/array exactly matching the
// form state (no coercion/transform), so its inferred type equals
// ApplicationFormValues and TanStack Form accepts it as a Standard Schema.
const numericString = z
  .string()
  .refine((v) => v.trim() === '' || /^\d+$/.test(v.trim()), {
    message: 'Enter a whole number',
  })

export const applicationFormSchema = z
  .object({
    company: z.string().min(1, 'Company is required').max(200),
    role: z.string().min(1, 'Role is required').max(200),
    url: z
      .string()
      .max(2000)
      .refine((v) => v === '' || z.url().safeParse(v).success, {
        message: 'Enter a valid URL',
      }),
    jobType: jobTypeSchema,
    location: z.string().max(200),
    salaryMin: numericString,
    salaryMax: numericString,
    tags: z.array(z.string().min(1).max(40)).max(20),
    notes: z.string().max(10_000),
    appliedAt: z.string().min(1, 'Date applied is required'),
  })
  .refine(
    (d) => {
      const min = d.salaryMin.trim() ? Number(d.salaryMin) : null
      const max = d.salaryMax.trim() ? Number(d.salaryMax) : null
      return min == null || max == null || max >= min
    },
    { message: 'Max salary must be ≥ min salary', path: ['salaryMax'] },
  )

export type ApplicationFormValues = {
  company: string
  role: string
  url: string
  jobType: (typeof JOB_TYPES)[number]
  location: string
  salaryMin: string
  salaryMax: string
  tags: Array<string>
  notes: string
  appliedAt: string
}

export function toCreatePayload(
  v: ApplicationFormValues,
): CreateApplicationInput {
  return {
    company: v.company.trim(),
    role: v.role.trim(),
    url: v.url.trim() ? v.url.trim() : null,
    jobType: v.jobType,
    location: v.location.trim() ? v.location.trim() : null,
    salaryMin: v.salaryMin.trim() ? Number(v.salaryMin) : null,
    salaryMax: v.salaryMax.trim() ? Number(v.salaryMax) : null,
    tags: v.tags,
    notes: v.notes.trim() ? v.notes.trim() : null,
    appliedAt: new Date(v.appliedAt),
  }
}

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>
export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema>
export type ListApplicationsInput = z.infer<typeof listApplicationsSchema>
export type TransitionStageInput = z.infer<typeof transitionStageSchema>
