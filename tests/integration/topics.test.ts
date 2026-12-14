import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createRoadmap, getRoadmap } from '#/server/services/roadmaps'
import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { topics } from '#/db/schema'
import {
  createTopic,
  deleteTopic,
  reorderTopics,
  updateTopic,
} from '#/server/services/topics'
import { createTestUser, deleteTestUser, errorCode } from './helpers'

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

async function newRoadmap(u = userId) {
  return (await createRoadmap(u, { title: 'R' })).id
}

describe('Topics', () => {
  it('creates a Topic that getRoadmap returns as Not started', async () => {
    const roadmapId = await newRoadmap()
    await createTopic(userId, { roadmapId, title: 'Graphs' })
    const rm = await getRoadmap(userId, { id: roadmapId })
    expect(rm.topics.map((t) => [t.title, t.status])).toEqual([
      ['Graphs', 'not_started'],
    ])
  })
  it("getRoadmap of another User's Roadmap → NOT_FOUND", async () => {
    const roadmapId = await newRoadmap()
    expect(await errorCode(getRoadmap(otherUserId, { id: roadmapId }))).toBe(
      'NOT_FOUND',
    )
  })
  it("createTopic in another User's Roadmap → NOT_FOUND", async () => {
    const roadmapId = await newRoadmap()
    expect(
      await errorCode(createTopic(otherUserId, { roadmapId, title: 'X' })),
    ).toBe('NOT_FOUND')
    expect((await getRoadmap(userId, { id: roadmapId })).topics).toEqual([])
  })
  it('creates a Subtopic under a Topic', async () => {
    const roadmapId = await newRoadmap()
    const trees = await createTopic(userId, { roadmapId, title: 'Trees' })
    await createTopic(userId, {
      roadmapId,
      parentTopicId: trees.id,
      title: 'BST',
    })
    const rm = await getRoadmap(userId, { id: roadmapId })
    expect(
      rm.topics.map((t) => [t.title, t.subtopics.map((s) => s.title)]),
    ).toEqual([['Trees', ['BST']]])
  })
  it('a Subtopic cannot have children → INVALID_PARENT', async () => {
    const roadmapId = await newRoadmap()
    const t = await createTopic(userId, { roadmapId, title: 'Graphs' })
    const sub = await createTopic(userId, {
      roadmapId,
      parentTopicId: t.id,
      title: 'BFS',
    })
    expect(
      await errorCode(
        createTopic(userId, {
          roadmapId,
          parentTopicId: sub.id,
          title: 'Too deep',
        }),
      ),
    ).toBe('INVALID_PARENT')
  })
  it("a parent from another Roadmap or another User's Topic → INVALID_PARENT", async () => {
    const a = await newRoadmap()
    const b = await newRoadmap()
    const inA = await createTopic(userId, { roadmapId: a, title: 'In A' })
    expect(
      await errorCode(
        createTopic(userId, {
          roadmapId: b,
          parentTopicId: inA.id,
          title: 'x',
        }),
      ),
    ).toBe('INVALID_PARENT')
    const theirs = await newRoadmap(otherUserId)
    const theirTopic = await createTopic(otherUserId, {
      roadmapId: theirs,
      title: 'T',
    })
    expect(
      await errorCode(
        createTopic(userId, {
          roadmapId: b,
          parentTopicId: theirTopic.id,
          title: 'x',
        }),
      ),
    ).toBe('INVALID_PARENT')
  })
  it('sets each Topic Status', async () => {
    const roadmapId = await newRoadmap()
    const { id } = await createTopic(userId, { roadmapId, title: 'DP' })
    const seen: string[] = []
    for (const status of [
      'learning',
      'done',
      'skipped',
      'not_started',
    ] as const) {
      await updateTopic(userId, { id, status })
      seen.push((await getRoadmap(userId, { id: roadmapId })).topics[0].status)
    }
    expect(seen).toEqual(['learning', 'done', 'skipped', 'not_started'])
  })
  it("another User's updateTopic → NOT_FOUND and leaves it unchanged", async () => {
    const roadmapId = await newRoadmap()
    const { id } = await createTopic(userId, { roadmapId, title: 'Mine' })
    expect(
      await errorCode(updateTopic(otherUserId, { id, status: 'done' })),
    ).toBe('NOT_FOUND')
    expect((await getRoadmap(userId, { id: roadmapId })).topics[0].status).toBe(
      'not_started',
    )
  })
  it('deleting a Topic removes it and its Subtopics', async () => {
    const roadmapId = await newRoadmap()
    const t = await createTopic(userId, { roadmapId, title: 'Graphs' })
    const sub = await createTopic(userId, {
      roadmapId,
      parentTopicId: t.id,
      title: 'BFS',
    })
    await deleteTopic(userId, { id: t.id })
    expect((await getRoadmap(userId, { id: roadmapId })).topics).toEqual([])
    expect(await db.select().from(topics).where(eq(topics.id, sub.id))).toEqual(
      [],
    )
  })
  it("another User's deleteTopic → NOT_FOUND and keeps it", async () => {
    const roadmapId = await newRoadmap()
    const { id } = await createTopic(userId, { roadmapId, title: 'Keep' })
    expect(await errorCode(deleteTopic(otherUserId, { id }))).toBe('NOT_FOUND')
    expect((await getRoadmap(userId, { id: roadmapId })).topics).toHaveLength(1)
  })
  it('reorders sibling Topics and Subtopics', async () => {
    const roadmapId = await newRoadmap()
    const a = await createTopic(userId, { roadmapId, title: 'A' })
    const b = await createTopic(userId, { roadmapId, title: 'B' })
    const a1 = await createTopic(userId, {
      roadmapId,
      parentTopicId: a.id,
      title: 'A1',
    })
    const a2 = await createTopic(userId, {
      roadmapId,
      parentTopicId: a.id,
      title: 'A2',
    })
    await reorderTopics(userId, {
      roadmapId,
      parentTopicId: null,
      ids: [b.id, a.id],
    })
    await reorderTopics(userId, {
      roadmapId,
      parentTopicId: a.id,
      ids: [a2.id, a1.id],
    })
    const rm = await getRoadmap(userId, { id: roadmapId })
    expect(
      rm.topics.map((t) => [t.title, t.subtopics.map((s) => s.title)]),
    ).toEqual([
      ['B', []],
      ['A', ['A2', 'A1']],
    ])
  })
  it('reorderTopics: ids not exactly the sibling set → INVALID_ORDER; another User → NOT_FOUND', async () => {
    const roadmapId = await newRoadmap()
    const a = await createTopic(userId, { roadmapId, title: 'A' })
    const b = await createTopic(userId, { roadmapId, title: 'B' })
    const a1 = await createTopic(userId, {
      roadmapId,
      parentTopicId: a.id,
      title: 'A1',
    })
    const top = { roadmapId, parentTopicId: null }
    expect(
      await errorCode(reorderTopics(userId, { ...top, ids: [b.id] })),
    ).toBe('INVALID_ORDER')
    expect(
      await errorCode(
        reorderTopics(userId, { ...top, ids: [b.id, a.id, a1.id] }),
      ),
    ).toBe('INVALID_ORDER')
    expect(
      await errorCode(
        reorderTopics(otherUserId, { ...top, ids: [b.id, a.id] }),
      ),
    ).toBe('NOT_FOUND')
    const rm = await getRoadmap(userId, { id: roadmapId })
    expect(rm.topics.map((t) => t.title)).toEqual(['A', 'B'])
  })
  it('the 201st Topic (Subtopics count) → LIMIT_REACHED', async () => {
    const roadmapId = await newRoadmap()
    const parent = await createTopic(userId, { roadmapId, title: 'T0' })
    for (let i = 1; i < 100; i++)
      await createTopic(userId, { roadmapId, title: `T${i}` })
    for (let i = 0; i < 100; i++) {
      await createTopic(userId, {
        roadmapId,
        parentTopicId: parent.id,
        title: `S${i}`,
      })
    }
    expect(
      await errorCode(createTopic(userId, { roadmapId, title: 'T201' })),
    ).toBe('LIMIT_REACHED')
  })
  it('a new Topic goes after its siblings, even after a reorder', async () => {
    const roadmapId = await newRoadmap()
    const a = await createTopic(userId, { roadmapId, title: 'A' })
    const b = await createTopic(userId, { roadmapId, title: 'B' })
    await reorderTopics(userId, {
      roadmapId,
      parentTopicId: null,
      ids: [b.id, a.id],
    })
    await createTopic(userId, { roadmapId, title: 'C' })
    const rm = await getRoadmap(userId, { id: roadmapId })
    expect(rm.topics.map((t) => t.title)).toEqual(['B', 'A', 'C'])
  })
})
