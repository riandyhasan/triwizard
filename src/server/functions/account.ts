// GDPR data export + right-to-deletion. Scoped to context.userId.
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { documents } from '@/db/app-schema'
import { user } from '@/db/auth-schema'
import { authMiddleware } from '@/server/middleware/auth'
import { deleteObject } from '@/lib/storage'
import * as accountService from '@/server/services/account'

export const exportUserData = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(({ context }) => accountService.exportUserData(context.userId))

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
