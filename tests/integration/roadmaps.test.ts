import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  createRoadmap,
  deleteRoadmap,
  listRoadmaps,
  reorderRoadmaps,
  updateRoadmap,
} from '#/server/services/roadmaps'
import { createTestUser, deleteTestUser, errorCode } from './helpers'

let userId: string
let otherUserId: string
const extraUsers: string[] = []
async function freshUser() {
  const id = await createTestUser()
  extraUsers.push(id)
  return id
}

beforeAll(async () => {
  userId = await createTestUser()
  otherUserId = await createTestUser()
})
afterAll(async () => {
  await deleteTestUser(userId)
  await deleteTestUser(otherUserId)
  for (const id of extraUsers) await deleteTestUser(id)
})

describe('Roadmaps', () => {
  it('creates a Roadmap and lists it', async () => {
    const { id } = await createRoadmap(userId, { title: 'Rust' })
    const list = await listRoadmaps(userId)
    expect(list.map((r) => [r.id, r.title])).toContainEqual([id, 'Rust'])
  })
  it('renames a Roadmap', async () => {
    const { id } = await createRoadmap(userId, { title: 'Go' })
    await updateRoadmap(userId, {
      id,
      title: 'Golang',
      description: 'Concurrency',
    })
    const row = (await listRoadmaps(userId)).find((r) => r.id === id)
    expect([row?.title, row?.description]).toEqual(['Golang', 'Concurrency'])
  })
  it("another User's rename → NOT_FOUND and leaves it unchanged", async () => {
    const { id } = await createRoadmap(userId, { title: 'Mine' })
    expect(
      await errorCode(updateRoadmap(otherUserId, { id, title: 'Stolen' })),
    ).toBe('NOT_FOUND')
    expect((await listRoadmaps(userId)).find((r) => r.id === id)?.title).toBe(
      'Mine',
    )
  })
  it('deletes a Roadmap', async () => {
    const { id } = await createRoadmap(userId, { title: 'Temp' })
    await deleteRoadmap(userId, { id })
    expect((await listRoadmaps(userId)).map((r) => r.id)).not.toContain(id)
  })
  it("another User's delete → NOT_FOUND and keeps it", async () => {
    const { id } = await createRoadmap(userId, { title: 'Keep' })
    expect(await errorCode(deleteRoadmap(otherUserId, { id }))).toBe(
      'NOT_FOUND',
    )
    expect((await listRoadmaps(userId)).map((r) => r.id)).toContain(id)
  })
  it('reorders Roadmaps', async () => {
    const u = await freshUser()
    const a = await createRoadmap(u, { title: 'A' })
    const b = await createRoadmap(u, { title: 'B' })
    const c = await createRoadmap(u, { title: 'C' })
    await reorderRoadmaps(u, { ids: [c.id, a.id, b.id] })
    expect((await listRoadmaps(u)).map((r) => r.title)).toEqual(['C', 'A', 'B'])
  })
  it("reorder with ids that aren't exactly the User's Roadmaps → INVALID_ORDER", async () => {
    const u = await freshUser()
    const a = await createRoadmap(u, { title: 'A' })
    const b = await createRoadmap(u, { title: 'B' })
    const foreign = await createRoadmap(otherUserId, { title: 'X' })
    expect(await errorCode(reorderRoadmaps(u, { ids: [b.id] }))).toBe(
      'INVALID_ORDER',
    )
    expect(
      await errorCode(reorderRoadmaps(u, { ids: [b.id, a.id, foreign.id] })),
    ).toBe('INVALID_ORDER')
    expect(await errorCode(reorderRoadmaps(u, { ids: [b.id, b.id] }))).toBe(
      'INVALID_ORDER',
    )
    expect((await listRoadmaps(u)).map((r) => r.title)).toEqual(['A', 'B'])
  })
  it('the 51st Roadmap → LIMIT_REACHED', async () => {
    const u = await freshUser()
    for (let i = 1; i <= 50; i++) await createRoadmap(u, { title: `R${i}` })
    expect(await errorCode(createRoadmap(u, { title: 'R51' }))).toBe(
      'LIMIT_REACHED',
    )
    expect(await listRoadmaps(u)).toHaveLength(50)
  })
  it('a new Roadmap goes last, even after a reorder', async () => {
    const u = await freshUser()
    const a = await createRoadmap(u, { title: 'A' })
    const b = await createRoadmap(u, { title: 'B' })
    await reorderRoadmaps(u, { ids: [b.id, a.id] })
    await createRoadmap(u, { title: 'C' })
    expect((await listRoadmaps(u)).map((r) => r.title)).toEqual(['B', 'A', 'C'])
  })
})
