// User-defined custom pipeline stages, scoped to context.userId.
import { createServerFn } from '@tanstack/react-start'
import { and, asc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { customStages } from '@/db/app-schema'
import { authMiddleware } from '@/server/middleware/auth'
import { customStageSchema, idParamSchema } from '@/lib/validators'

export const listCustomStages = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    db
      .select()
      .from(customStages)
      .where(eq(customStages.userId, context.userId))
      .orderBy(asc(customStages.sortOrder), asc(customStages.createdAt)),
  )

export const createCustomStage = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(customStageSchema)
  .handler(async ({ data, context }) => {
    const [row] = await db
      .insert(customStages)
      .values({
        userId: context.userId,
        name: data.name,
        anchorAfterStage: data.anchorAfterStage,
        isTerminal: data.isTerminal,
      })
      .returning()
    return row
  })

export const deleteCustomStage = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(idParamSchema)
  .handler(async ({ data, context }) => {
    await db
      .delete(customStages)
      .where(
        and(
          eq(customStages.id, data.id),
          eq(customStages.userId, context.userId),
        ),
      )
    return { id: data.id }
  })
