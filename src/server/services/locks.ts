// Row locks that serialize per-User or per-parent limit checks
// (count-then-insert) so concurrent requests cannot exceed a limit.
import { eq } from 'drizzle-orm'
import type { db } from '#/db'
import { user } from '#/db/schema'

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

export async function lockUser(tx: Tx, userId: string) {
  await tx
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, userId))
    .for('update')
}
