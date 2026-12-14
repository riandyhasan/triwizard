import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createRoadmap, getRoadmap } from '#/server/services/roadmaps'
import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { applications, topicLinks } from '#/db/schema'
import { createTopic, deleteTopic, updateTopic } from '#/server/services/topics'
import {
  getApplicationPrep,
  linkTopic,
  searchTopics,
  unlinkTopic,
} from '#/server/services/topic-links'
import {
  createTestApplication,
  createTestUser,
  deleteTestUser,
  errorCode,
  setTrashed,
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

async function newTopic(u = userId, roadmapTitle = 'R') {
  const roadmapId = (await createRoadmap(u, { title: roadmapTitle })).id
  const topicId = (await createTopic(u, { roadmapId, title: 'Graphs' })).id
  return { roadmapId, topicId }
}
async function neededFor(roadmapId: string) {
  return (await getRoadmap(userId, { id: roadmapId })).topics[0].neededFor
}

describe('Topic Links', () => {
  it("links a Topic to an Application; the Topic's Needed for lists it", async () => {
    const { roadmapId, topicId } = await newTopic()
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await linkTopic(userId, { topicId, applicationId })
    expect(await neededFor(roadmapId)).toEqual([
      { id: applicationId, company: 'Acme', role: 'SWE' },
    ])
  })
  it('linking the same pair twice is idempotent', async () => {
    const { roadmapId, topicId } = await newTopic()
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await linkTopic(userId, { topicId, applicationId })
    expect(await errorCode(linkTopic(userId, { topicId, applicationId }))).toBe(
      'NO_ERROR',
    )
    expect(await neededFor(roadmapId)).toHaveLength(1)
  })
  it("linking another User's Topic → NOT_FOUND", async () => {
    const theirs = await newTopic(otherUserId)
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    expect(
      await errorCode(
        linkTopic(userId, { topicId: theirs.topicId, applicationId }),
      ),
    ).toBe('NOT_FOUND')
  })
  it("linking to another User's Application → NOT_FOUND", async () => {
    const { roadmapId, topicId } = await newTopic()
    const theirApp = await createTestApplication(otherUserId, {
      company: 'X',
      role: 'Y',
    })
    expect(
      await errorCode(linkTopic(userId, { topicId, applicationId: theirApp })),
    ).toBe('NOT_FOUND')
    expect(await neededFor(roadmapId)).toEqual([])
  })
  it('unlinking removes the Topic Link', async () => {
    const { roadmapId, topicId } = await newTopic()
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await linkTopic(userId, { topicId, applicationId })
    await unlinkTopic(userId, { topicId, applicationId })
    expect(await neededFor(roadmapId)).toEqual([])
  })
  it("another User's unlinkTopic → NOT_FOUND and the link stays", async () => {
    const { roadmapId, topicId } = await newTopic()
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await linkTopic(userId, { topicId, applicationId })
    expect(
      await errorCode(unlinkTopic(otherUserId, { topicId, applicationId })),
    ).toBe('NOT_FOUND')
    expect(await neededFor(roadmapId)).toHaveLength(1)
  })
  it('a trashed Application is hidden from Needed for; Restore brings it back', async () => {
    const { roadmapId, topicId } = await newTopic()
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await linkTopic(userId, { topicId, applicationId })
    await setTrashed(applicationId, true)
    const whileTrashed = await neededFor(roadmapId)
    await setTrashed(applicationId, false)
    const afterRestore = await neededFor(roadmapId)
    expect([whileTrashed.length, afterRestore.length]).toEqual([0, 1])
  })
  it('a Subtopic shows its own Needed for', async () => {
    const { roadmapId, topicId } = await newTopic()
    const sub = await createTopic(userId, {
      roadmapId,
      parentTopicId: topicId,
      title: 'BFS',
    })
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await linkTopic(userId, { topicId: sub.id, applicationId })
    const rm = await getRoadmap(userId, { id: roadmapId })
    expect([
      rm.topics[0].neededFor,
      rm.topics[0].subtopics[0].neededFor,
    ]).toEqual([[], [{ id: applicationId, company: 'Acme', role: 'SWE' }]])
  })
  it('an Application in a Terminal Stage can be linked and still shows', async () => {
    const { roadmapId, topicId } = await newTopic()
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
      currentStage: 'offer',
    })
    await linkTopic(userId, { topicId, applicationId })
    expect((await neededFor(roadmapId)).map((a) => a.id)).toEqual([
      applicationId,
    ])
  })
  it('deleting a Topic removes its links and keeps the Application', async () => {
    const { topicId } = await newTopic()
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await linkTopic(userId, { topicId, applicationId })
    await deleteTopic(userId, { id: topicId })
    const links = await db
      .select()
      .from(topicLinks)
      .where(eq(topicLinks.topicId, topicId))
    const apps = await db
      .select()
      .from(applications)
      .where(eq(applications.id, applicationId))
    expect([links.length, apps.length]).toEqual([0, 1])
  })
  it('Prep groups linked Topics by Roadmap with status and n/m Done', async () => {
    const u = await createTestUser()
    try {
      const dsa = (await createRoadmap(u, { title: 'DSA' })).id
      const sd = (await createRoadmap(u, { title: 'System Design' })).id
      const graphs = await createTopic(u, { roadmapId: dsa, title: 'Graphs' })
      const dp = await createTopic(u, { roadmapId: dsa, title: 'DP' })
      const caching = await createTopic(u, { roadmapId: sd, title: 'Caching' })
      await updateTopic(u, { id: graphs.id, status: 'done' })
      const applicationId = await createTestApplication(u, {
        company: 'Acme',
        role: 'SWE',
      })
      for (const t of [graphs, dp, caching])
        await linkTopic(u, { topicId: t.id, applicationId })
      const prep = await getApplicationPrep(u, { applicationId })
      expect(
        prep.map((g) => [
          g.roadmapTitle,
          g.done,
          g.total,
          g.topics.map((t) => [t.title, t.status]),
        ]),
      ).toEqual([
        [
          'DSA',
          1,
          2,
          [
            ['Graphs', 'done'],
            ['DP', 'not_started'],
          ],
        ],
        ['System Design', 0, 1, [['Caching', 'not_started']]],
      ])
    } finally {
      await deleteTestUser(u)
    }
  })
  it("Prep of another User's Application → NOT_FOUND", async () => {
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    expect(
      await errorCode(getApplicationPrep(otherUserId, { applicationId })),
    ).toBe('NOT_FOUND')
  })
  it('Prep of a trashed Application → NOT_FOUND', async () => {
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await setTrashed(applicationId, true)
    expect(await errorCode(getApplicationPrep(userId, { applicationId }))).toBe(
      'NOT_FOUND',
    )
  })
  it('linking to a trashed Application → NOT_FOUND', async () => {
    const { roadmapId, topicId } = await newTopic()
    const applicationId = await createTestApplication(userId, {
      company: 'Acme',
      role: 'SWE',
    })
    await setTrashed(applicationId, true)
    expect(await errorCode(linkTopic(userId, { topicId, applicationId }))).toBe(
      'NOT_FOUND',
    )
    await setTrashed(applicationId, false)
    expect(await neededFor(roadmapId)).toEqual([])
  })
  it("searchTopics finds the User's Topics by title across Roadmaps, case-insensitively", async () => {
    const u = await createTestUser()
    try {
      const a = (await createRoadmap(u, { title: 'DSA' })).id
      const b = (await createRoadmap(u, { title: 'SD' })).id
      await createTopic(u, { roadmapId: a, title: 'Graphs' })
      await createTopic(u, { roadmapId: b, title: 'Graph databases' })
      await createTopic(u, { roadmapId: b, title: 'Caching' })
      const found = await searchTopics(u, { query: 'GRAPH' })
      expect(found.map((t) => [t.title, t.roadmapTitle]).sort()).toEqual([
        ['Graph databases', 'SD'],
        ['Graphs', 'DSA'],
      ])
    } finally {
      await deleteTestUser(u)
    }
  })
  it("searchTopics returns at most 50 and never another User's Topics", async () => {
    const u = await createTestUser()
    try {
      const a = (await createRoadmap(u, { title: 'R' })).id
      for (let i = 0; i < 55; i++)
        await createTopic(u, { roadmapId: a, title: `Zeta ${i}` })
      const theirs = (await createRoadmap(otherUserId, { title: 'Theirs' })).id
      await createTopic(otherUserId, {
        roadmapId: theirs,
        title: 'Zeta private',
      })
      const found = await searchTopics(u, { query: 'zeta' })
      expect([
        found.length,
        found.some((t) => t.title === 'Zeta private'),
      ]).toEqual([50, false])
    } finally {
      await deleteTestUser(u)
    }
  })
  it("searchTopics treats '%' and '_' literally", async () => {
    const u = await createTestUser()
    try {
      const a = (await createRoadmap(u, { title: 'R' })).id
      await createTopic(u, { roadmapId: a, title: '100% coverage' })
      await createTopic(u, { roadmapId: a, title: 'snake_case' })
      await createTopic(u, { roadmapId: a, title: 'Graphs' })
      const pct = await searchTopics(u, { query: '%' })
      const und = await searchTopics(u, { query: '_' })
      expect([pct.map((t) => t.title), und.map((t) => t.title)]).toEqual([
        ['100% coverage'],
        ['snake_case'],
      ])
    } finally {
      await deleteTestUser(u)
    }
  })
})
