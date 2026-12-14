// Learning domain constants shared by services, Templates and UI
// (docs/specs/learning.md → Rules).
import { z } from 'zod'

export const LEARNING_LIMITS = {
  roadmapsPerUser: 50,
  topicsPerRoadmap: 200,
  materialsPerTopic: 50,
} as const

const titleSchema = z.string().trim().min(1).max(200)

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
