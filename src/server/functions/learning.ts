// Learning server fns (docs/specs/learning.md). Thin wrappers: every handler
// delegates to a service in src/server/services/ with context.userId.
import { createServerFn } from '@tanstack/react-start'
import { authMiddleware } from '@/server/middleware/auth'
import { idParamSchema } from '@/lib/validators'
import {
  createRoadmapSchema,
  reorderSchema,
  updateRoadmapSchema,
} from '@/lib/learning'
import * as roadmapsService from '@/server/services/roadmaps'

/* ------------------------------ Roadmaps ------------------------------- */

export const getRoadmaps = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(({ context }) => roadmapsService.listRoadmaps(context.userId))

export const createRoadmap = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(createRoadmapSchema)
  .handler(({ data, context }) =>
    roadmapsService.createRoadmap(context.userId, data),
  )

export const updateRoadmap = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(updateRoadmapSchema)
  .handler(({ data, context }) =>
    roadmapsService.updateRoadmap(context.userId, data),
  )

export const deleteRoadmap = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(idParamSchema)
  .handler(({ data, context }) =>
    roadmapsService.deleteRoadmap(context.userId, data),
  )

export const reorderRoadmaps = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(reorderSchema)
  .handler(({ data, context }) =>
    roadmapsService.reorderRoadmaps(context.userId, data),
  )
