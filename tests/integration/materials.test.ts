import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createRoadmap, getRoadmap } from '#/server/services/roadmaps'
import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { materials } from '#/db/schema'
import { createTopic, deleteTopic, updateTopic } from '#/server/services/topics'
import {
  createMaterial,
  deleteMaterial,
  reorderMaterials,
  toggleMaterialDone,
  updateMaterial,
} from '#/server/services/materials'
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

async function newTopic(u = userId) {
  const roadmapId = (await createRoadmap(u, { title: 'R' })).id
  const topicId = (await createTopic(u, { roadmapId, title: 'T' })).id
  return { roadmapId, topicId }
}

async function materialsOf(roadmapId: string) {
  return (await getRoadmap(userId, { id: roadmapId })).topics[0].materials
}

describe('Materials', () => {
  it('creates a Read Material that getRoadmap shows under its Topic', async () => {
    const { roadmapId, topicId } = await newTopic()
    await createMaterial(userId, {
      topicId,
      kind: 'read',
      title: 'Big-O Cheat Sheet',
      url: 'https://www.bigocheatsheet.com/',
      source: 'bigocheatsheet.com',
    })
    expect(
      (await materialsOf(roadmapId)).map((m) => [
        m.kind,
        m.title,
        m.url,
        m.isDone,
      ]),
    ).toEqual([
      ['read', 'Big-O Cheat Sheet', 'https://www.bigocheatsheet.com/', false],
    ])
  })
  it("a Subtopic's Materials appear under that Subtopic", async () => {
    const { roadmapId, topicId } = await newTopic()
    const sub = await createTopic(userId, {
      roadmapId,
      parentTopicId: topicId,
      title: 'BFS',
    })
    await createMaterial(userId, {
      topicId: sub.id,
      kind: 'exercise',
      title: 'Number of Islands',
      url: 'https://leetcode.com/problems/number-of-islands/',
    })
    const rm = await getRoadmap(userId, { id: roadmapId })
    expect(rm.topics[0].subtopics[0].materials.map((m) => m.title)).toEqual([
      'Number of Islands',
    ])
  })
  it('a non-http(s) URL → INVALID_URL and nothing is saved', async () => {
    const { roadmapId, topicId } = await newTopic()
    for (const url of [
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'ftp://example.com/file',
      'not a url',
    ]) {
      expect(
        await errorCode(
          createMaterial(userId, { topicId, kind: 'read', title: 'x', url }),
        ),
      ).toBe('INVALID_URL')
    }
    expect(await materialsOf(roadmapId)).toEqual([])
  })
  it('a Note needs a body and no URL → INVALID_MATERIAL', async () => {
    const { roadmapId, topicId } = await newTopic()
    await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'Notes',
      body: '# Heaps',
    })
    expect(
      await errorCode(
        createMaterial(userId, {
          topicId,
          kind: 'note',
          title: 'x',
          body: 'b',
          url: 'https://example.com',
        }),
      ),
    ).toBe('INVALID_MATERIAL')
    expect(
      await errorCode(
        createMaterial(userId, { topicId, kind: 'note', title: 'x' }),
      ),
    ).toBe('INVALID_MATERIAL')
    expect(
      (await materialsOf(roadmapId)).map((m) => [m.kind, m.body, m.url]),
    ).toEqual([['note', '# Heaps', null]])
  })
  it('a Read/Video/Exercise needs a URL (INVALID_URL) and no body (INVALID_MATERIAL)', async () => {
    const { roadmapId, topicId } = await newTopic()
    for (const kind of ['read', 'video', 'exercise'] as const) {
      expect(
        await errorCode(createMaterial(userId, { topicId, kind, title: 'x' })),
      ).toBe('INVALID_URL')
      expect(
        await errorCode(
          createMaterial(userId, {
            topicId,
            kind,
            title: 'x',
            url: 'https://a.dev',
            body: 'b',
          }),
        ),
      ).toBe('INVALID_MATERIAL')
    }
    expect(await materialsOf(roadmapId)).toEqual([])
  })
  it("createMaterial on another User's Topic → NOT_FOUND", async () => {
    const { roadmapId, topicId } = await newTopic()
    expect(
      await errorCode(
        createMaterial(otherUserId, {
          topicId,
          kind: 'read',
          title: 'x',
          url: 'https://a.dev',
        }),
      ),
    ).toBe('NOT_FOUND')
    expect(await materialsOf(roadmapId)).toEqual([])
  })
  it('the 51st Material on a Topic → LIMIT_REACHED', async () => {
    const { topicId } = await newTopic()
    const note = (i: number) => ({
      topicId,
      kind: 'note' as const,
      title: `N${i}`,
      body: 'b',
    })
    for (let i = 1; i <= 50; i++) await createMaterial(userId, note(i))
    expect(await errorCode(createMaterial(userId, note(51)))).toBe(
      'LIMIT_REACHED',
    )
  })
  it("edits a Material's title and URL", async () => {
    const { roadmapId, topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'video',
      title: 'Old',
      url: 'https://a.dev/old',
    })
    await updateMaterial(userId, {
      id,
      title: 'New',
      url: 'https://a.dev/new',
      meta: '45 min',
    })
    expect(
      (await materialsOf(roadmapId)).map((m) => [m.title, m.url, m.meta]),
    ).toEqual([['New', 'https://a.dev/new', '45 min']])
  })
  it('updateMaterial keeps the Kind rules (INVALID_URL, INVALID_MATERIAL)', async () => {
    const { roadmapId, topicId } = await newTopic()
    const link = await createMaterial(userId, {
      topicId,
      kind: 'read',
      title: 'L',
      url: 'https://a.dev',
    })
    const note = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    expect(
      await errorCode(
        updateMaterial(userId, { id: link.id, url: 'javascript:x' }),
      ),
    ).toBe('INVALID_URL')
    expect(
      await errorCode(
        updateMaterial(userId, { id: note.id, url: 'https://a.dev' }),
      ),
    ).toBe('INVALID_MATERIAL')
    expect((await materialsOf(roadmapId)).map((m) => m.url)).toEqual([
      'https://a.dev',
      null,
    ])
  })
  it("another User's updateMaterial → NOT_FOUND", async () => {
    const { roadmapId, topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    expect(
      await errorCode(updateMaterial(otherUserId, { id, title: 'Stolen' })),
    ).toBe('NOT_FOUND')
    expect((await materialsOf(roadmapId))[0].title).toBe('N')
  })
  it('deletes a Material', async () => {
    const { roadmapId, topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    await deleteMaterial(userId, { id })
    expect(await materialsOf(roadmapId)).toEqual([])
  })
  it("another User's deleteMaterial → NOT_FOUND and keeps it", async () => {
    const { roadmapId, topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    expect(await errorCode(deleteMaterial(otherUserId, { id }))).toBe(
      'NOT_FOUND',
    )
    expect(await materialsOf(roadmapId)).toHaveLength(1)
  })
  it("reorders a Topic's Materials, and a new Material goes last", async () => {
    const { roadmapId, topicId } = await newTopic()
    const note = (title: string) => ({
      topicId,
      kind: 'note' as const,
      title,
      body: 'b',
    })
    const a = await createMaterial(userId, note('A'))
    const b = await createMaterial(userId, note('B'))
    await reorderMaterials(userId, { topicId, ids: [b.id, a.id] })
    await createMaterial(userId, note('C'))
    expect((await materialsOf(roadmapId)).map((m) => m.title)).toEqual([
      'B',
      'A',
      'C',
    ])
  })
  it("reorderMaterials: ids not exactly the Topic's Materials → INVALID_ORDER; another User → NOT_FOUND", async () => {
    const { roadmapId, topicId } = await newTopic()
    const other = await newTopic()
    const note = (t: string, title: string) => ({
      topicId: t,
      kind: 'note' as const,
      title,
      body: 'b',
    })
    const a = await createMaterial(userId, note(topicId, 'A'))
    const b = await createMaterial(userId, note(topicId, 'B'))
    const elsewhere = await createMaterial(userId, note(other.topicId, 'X'))
    expect(
      await errorCode(reorderMaterials(userId, { topicId, ids: [b.id] })),
    ).toBe('INVALID_ORDER')
    expect(
      await errorCode(
        reorderMaterials(userId, { topicId, ids: [b.id, a.id, elsewhere.id] }),
      ),
    ).toBe('INVALID_ORDER')
    expect(
      await errorCode(
        reorderMaterials(otherUserId, { topicId, ids: [b.id, a.id] }),
      ),
    ).toBe('NOT_FOUND')
    expect((await materialsOf(roadmapId)).map((m) => m.title)).toEqual([
      'A',
      'B',
    ])
  })
  it("toggling flips a Material's done state", async () => {
    const { roadmapId, topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    await toggleMaterialDone(userId, { id })
    const afterOne = (await materialsOf(roadmapId))[0].isDone
    await toggleMaterialDone(userId, { id })
    const afterTwo = (await materialsOf(roadmapId))[0].isDone
    expect([afterOne, afterTwo]).toEqual([true, false])
  })
  it('ticking a Material done moves a Not started Topic to Learning', async () => {
    const { roadmapId, topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    await toggleMaterialDone(userId, { id })
    expect((await getRoadmap(userId, { id: roadmapId })).topics[0].status).toBe(
      'learning',
    )
  })
  it('ticking in a Done or Skipped Topic leaves its status alone', async () => {
    const result: string[] = []
    for (const status of ['done', 'skipped'] as const) {
      const { roadmapId, topicId } = await newTopic()
      await updateTopic(userId, { id: topicId, status })
      const { id } = await createMaterial(userId, {
        topicId,
        kind: 'note',
        title: 'N',
        body: 'b',
      })
      await toggleMaterialDone(userId, { id })
      result.push(
        (await getRoadmap(userId, { id: roadmapId })).topics[0].status,
      )
    }
    expect(result).toEqual(['done', 'skipped'])
  })
  it('unticking a Material never changes Topic Status', async () => {
    const { roadmapId, topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    await toggleMaterialDone(userId, { id })
    await toggleMaterialDone(userId, { id })
    expect((await getRoadmap(userId, { id: roadmapId })).topics[0].status).toBe(
      'learning',
    )
  })
  it('ticking every Material does not set the Topic to Done', async () => {
    const { roadmapId, topicId } = await newTopic()
    for (const title of ['A', 'B']) {
      const { id } = await createMaterial(userId, {
        topicId,
        kind: 'note',
        title,
        body: 'b',
      })
      await toggleMaterialDone(userId, { id })
    }
    expect((await getRoadmap(userId, { id: roadmapId })).topics[0].status).toBe(
      'learning',
    )
  })
  it("another User's toggleMaterialDone → NOT_FOUND and nothing changes", async () => {
    const { roadmapId, topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    expect(await errorCode(toggleMaterialDone(otherUserId, { id }))).toBe(
      'NOT_FOUND',
    )
    const t = (await getRoadmap(userId, { id: roadmapId })).topics[0]
    expect([t.status, t.materials[0].isDone]).toEqual(['not_started', false])
  })
  it('deleting a Topic removes its Materials', async () => {
    const { topicId } = await newTopic()
    const { id } = await createMaterial(userId, {
      topicId,
      kind: 'note',
      title: 'N',
      body: 'b',
    })
    await deleteTopic(userId, { id: topicId })
    expect(
      await db.select().from(materials).where(eq(materials.id, id)),
    ).toEqual([])
  })
})
