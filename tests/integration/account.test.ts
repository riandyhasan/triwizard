import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { inArray } from 'drizzle-orm'
import { db } from '#/db'
import { materials, roadmaps, topicLinks, topics } from '#/db/schema'
import { exportUserData } from '#/server/services/account'
import { createMaterial } from '#/server/services/materials'
import { createRoadmap } from '#/server/services/roadmaps'
import { linkTopic } from '#/server/services/topic-links'
import { createTopic } from '#/server/services/topics'
import {
  createTestApplication,
  createTestUser,
  deleteTestUser,
} from './helpers'

let userId: string
let otherUserId: string
beforeAll(async () => {
  userId = await createTestUser()
  otherUserId = await createTestUser()
})
afterAll(async () => {
  await deleteTestUser(userId)
  await deleteTestUser(otherUserId)
})

async function seedLearning(u: string) {
  const roadmapId = (await createRoadmap(u, { title: 'DSA' })).id
  const topicId = (await createTopic(u, { roadmapId, title: 'Graphs' })).id
  const materialId = (
    await createMaterial(u, { topicId, kind: 'note', title: 'N', body: 'b' })
  ).id
  const applicationId = await createTestApplication(u, {
    company: 'Acme',
    role: 'SWE',
  })
  await linkTopic(u, { topicId, applicationId })
  return { roadmapId, topicId, materialId, applicationId }
}

describe('Account', () => {
  it("Data Export includes the User's Roadmaps, Topics, Materials and Topic Links only", async () => {
    const mine = await seedLearning(userId)
    await seedLearning(otherUserId)
    const data = await exportUserData(userId)
    expect({
      roadmaps: data.roadmaps.map((r) => r.id),
      topics: data.topics.map((t) => t.id),
      materials: data.materials.map((m) => m.id),
      topicLinks: data.topicLinks.map((l) => [l.topicId, l.applicationId]),
    }).toEqual({
      roadmaps: [mine.roadmapId],
      topics: [mine.topicId],
      materials: [mine.materialId],
      topicLinks: [[mine.topicId, mine.applicationId]],
    })
  })
  it('Account Deletion removes every Learning row (FK cascade from user)', async () => {
    const u = await createTestUser()
    const s = await seedLearning(u)
    await deleteTestUser(u) // the DB half of deleteAccount: delete the user row
    const left = await Promise.all([
      db
        .select()
        .from(roadmaps)
        .where(inArray(roadmaps.id, [s.roadmapId])),
      db
        .select()
        .from(topics)
        .where(inArray(topics.id, [s.topicId])),
      db
        .select()
        .from(materials)
        .where(inArray(materials.id, [s.materialId])),
      db
        .select()
        .from(topicLinks)
        .where(inArray(topicLinks.topicId, [s.topicId])),
    ])
    expect(left.map((rows) => rows.length)).toEqual([0, 0, 0, 0])
  })
})
