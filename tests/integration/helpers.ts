// Integration-test harness. Each test file creates throwaway Users and
// deletes them in afterAll; the FK cascade from `user` removes every owned row.
import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { user } from '#/db/schema'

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
