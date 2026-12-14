// Shape and rules of a Roadmap Template (docs/specs/learning.md → Roadmap
// Templates). Templates live in code, belong to no User and have no Notes.
import { z } from 'zod'
import { LEARNING_LIMITS, isHttpUrl, titleSchema } from '#/lib/learning'

const templateMaterialSchema = z.object({
  kind: z.enum(['read', 'video', 'exercise']), // no Notes in Templates
  title: titleSchema,
  url: z.string().refine(isHttpUrl, 'must be an http(s) URL'),
  source: z.string().optional(),
  meta: z.string().optional(),
})

// strict: a Subtopic carrying `subtopics` (depth > 2) is refused.
const templateSubtopicSchema = z.strictObject({
  title: titleSchema,
  materials: z
    .array(templateMaterialSchema)
    .max(LEARNING_LIMITS.materialsPerTopic),
})

const templateTopicSchema = templateSubtopicSchema.extend({
  subtopics: z.array(templateSubtopicSchema),
})

export const templateSchema = z.object({
  id: z.string(),
  version: z.number().int().positive(),
  title: titleSchema,
  description: z.string(),
  topics: z
    .array(templateTopicSchema)
    .refine(
      (ts) =>
        ts.reduce((n, t) => n + 1 + t.subtopics.length, 0) <=
        LEARNING_LIMITS.topicsPerRoadmap,
      'too many Topics (Subtopics included)',
    ),
})

export type TemplateMaterial = z.infer<typeof templateMaterialSchema>
export type TemplateSubtopic = z.infer<typeof templateSubtopicSchema>
export type TemplateTopic = z.infer<typeof templateTopicSchema>
export type RoadmapTemplate = z.infer<typeof templateSchema>
