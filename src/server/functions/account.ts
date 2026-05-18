// GDPR data export + right-to-deletion. Scoped to context.userId.
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import {
  applications,
  customStages,
  documents,
  stageTransitions,
} from '@/db/app-schema'
import { user } from '@/db/auth-schema'
import { authMiddleware } from '@/server/middleware/auth'
import { deleteObject } from '@/lib/storage'

export const exportUserData = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { userId } = context
    const [me] = await db
      .select()
      .from(user)
      .where(eq(user.id, userId))
    const apps = await db
      .select()
      .from(applications)
      .where(eq(applications.userId, userId))
    const transitions = await db
      .select()
      .from(stageTransitions)
      .where(eq(stageTransitions.userId, userId))
    const docs = await db
      .select()
      .from(documents)
      .where(eq(documents.userId, userId))
    const stages = await db
      .select()
      .from(customStages)
      .where(eq(customStages.userId, userId))

    return {
      exportedAt: new Date().toISOString(),
      user: me ?? null,
      applications: apps,
      stageTransitions: transitions,
      documents: docs, // metadata only; files via the download route
      customStages: stages,
    }
  })

export const deleteAccount = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator((data: { confirm: string }) => {
    if (data?.confirm !== 'DELETE') throw new Error('CONFIRM_REQUIRED')
    return data
  })
  .handler(async ({ context }) => {
    const { userId } = context
    // Remove stored objects first (DB cascade can't reach the filesystem).
    const docs = await db
      .select({ path: documents.storagePath })
      .from(documents)
      .where(eq(documents.userId, userId))
    const seen = new Set<string>()
    for (const d of docs) {
      if (seen.has(d.path)) continue
      seen.add(d.path)
      await deleteObject(d.path).catch(() => undefined)
    }
    // Deleting the user cascades sessions, accounts, applications,
    // stage_transitions, documents, custom_stages (FK onDelete: cascade).
    await db.delete(user).where(eq(user.id, userId))
    return { ok: true }
  })
