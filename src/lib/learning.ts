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
