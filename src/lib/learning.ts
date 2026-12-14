// Learning domain constants shared by services, Templates and UI
// (docs/specs/learning.md → Rules).
import { z } from 'zod'

export const LEARNING_LIMITS = {
  roadmapsPerUser: 50,
  topicsPerRoadmap: 200,
  materialsPerTopic: 50,
} as const

export const titleSchema = z.string().trim().min(1).max(200)

const descriptionSchema = z.string().max(2000).nullable().optional()

export const createRoadmapSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
})
export const updateRoadmapSchema = createRoadmapSchema
  .partial()
  .extend({ id: z.uuid() })
export const reorderSchema = z.object({ ids: z.array(z.uuid()).max(200) })

export const TOPIC_STATUSES = [
  'not_started',
  'learning',
  'done',
  'skipped',
] as const
export type TopicStatus = (typeof TOPIC_STATUSES)[number]
export const TOPIC_STATUS_LABELS: Record<TopicStatus, string> = {
  not_started: 'Not started',
  learning: 'Learning',
  done: 'Done',
  skipped: 'Skipped',
}

export const createTopicSchema = z.object({
  roadmapId: z.uuid(),
  parentTopicId: z.uuid().nullable().optional(),
  title: titleSchema,
  description: descriptionSchema,
})
export const updateTopicSchema = z.object({
  id: z.uuid(),
  title: titleSchema.optional(),
  description: descriptionSchema,
  status: z.enum(TOPIC_STATUSES).optional(),
})
export const reorderTopicsSchema = z.object({
  roadmapId: z.uuid(),
  parentTopicId: z.uuid().nullable(),
  ids: z.array(z.uuid()).max(200),
})

export const MATERIAL_KINDS = ['read', 'video', 'exercise', 'note'] as const
export type MaterialKind = (typeof MATERIAL_KINDS)[number]

/** True only for an absolute http: or https: URL (FR-LRN-12). */
export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

// Field bounds only. Kind rules and the http(s) check live in the service so
// they surface as INVALID_URL / INVALID_MATERIAL (services/materials.ts).
const materialFields = {
  title: titleSchema,
  url: z.string().max(2048).nullable().optional(),
  body: z.string().max(20000).nullable().optional(),
  source: z.string().max(100).nullable().optional(),
  meta: z.string().max(100).nullable().optional(),
}
export const createMaterialSchema = z.object({
  topicId: z.uuid(),
  kind: z.enum(MATERIAL_KINDS),
  ...materialFields,
})
export const updateMaterialSchema = z.object({
  id: z.uuid(),
  ...materialFields,
  title: titleSchema.optional(),
})
export const reorderMaterialsSchema = z.object({
  topicId: z.uuid(),
  ids: z.array(z.uuid()).max(50),
})

/** Roadmap Progress: Done ÷ (all Topics and Subtopics − Skipped), as a %. */
export function roadmapProgress(statuses: TopicStatus[]) {
  const done = statuses.filter((s) => s === 'done').length
  const counted = statuses.filter((s) => s !== 'skipped').length
  const percent = counted === 0 ? null : Math.round((done / counted) * 100)
  return { done, counted, percent }
}

/** "DSA", then "DSA (2)", "DSA (3)"…: the first title not already taken. */
export function nextCopyTitle(base: string, existingTitles: string[]): string {
  const taken = new Set(existingTitles)
  if (!taken.has(base)) return base
  let n = 2
  while (taken.has(`${base} (${n})`)) n++
  return `${base} (${n})`
}

export const topicLinkSchema = z.object({
  topicId: z.uuid(),
  applicationId: z.uuid(),
})
export const applicationPrepSchema = z.object({ applicationId: z.uuid() })
export const searchTopicsSchema = z.object({ query: z.string().max(200) })
