// Integration-test harness. Each test file creates throwaway Users and
// deletes them in afterAll; the FK cascade from `user` removes every owned row.
import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { applications, user } from '#/db/schema'

export async function createTestUser(): Promise<string> {
  const id = `test-${crypto.randomUUID()}`
  await db
    .insert(user)
    .values({ id, name: 'Test User', email: `${id}@test.local` })
  return id
}

export async function deleteTestUser(id: string): Promise<void> {
  await db.delete(user).where(eq(user.id, id))
}

/** Await a promise that should reject; return its Error message. */
export async function errorCode(p: Promise<unknown>): Promise<string> {
  try {
    await p
  } catch (e) {
    return (e as Error).message
  }
  return 'NO_ERROR'
}

/** Insert an Application for the User (there is no Application service yet). */
export async function createTestApplication(
  userId: string,
  values: { company: string; role: string; currentStage?: 'applied' | 'offer' },
) {
  const [row] = await db
    .insert(applications)
    .values({ userId, jobType: 'full_time', appliedAt: new Date(), ...values })
    .returning({ id: applications.id })
  return row.id
}

/** Move an Application to Trash (deletedAt = now) or Restore it (null). */
export async function setTrashed(applicationId: string, trashed: boolean) {
  await db
    .update(applications)
    .set({ deletedAt: trashed ? new Date() : null })
    .where(eq(applications.id, applicationId))
}
