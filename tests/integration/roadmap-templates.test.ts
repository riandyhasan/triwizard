import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  createRoadmap,
  getRoadmap,
  listRoadmaps,
} from '#/server/services/roadmaps'
import {
  listRoadmapTemplates,
  startRoadmapTemplate,
} from '#/server/services/roadmap-templates'
import { createTestUser, deleteTestUser, errorCode } from './helpers'

const users: string[] = []
async function freshUser() {
  const id = await createTestUser()
  users.push(id)
  return id
}
let userId: string
beforeAll(async () => {
  userId = await freshUser()
})
afterAll(async () => {
  for (const id of users) await deleteTestUser(id)
})

describe('startRoadmapTemplate', () => {
  it('copies the DSA Template into a new Roadmap, all not started', async () => {
    const { id } = await startRoadmapTemplate(userId, { templateId: 'dsa' })
    const rm = await getRoadmap(userId, { id })
    const all = rm.topics.flatMap((t) => [t, ...t.subtopics])
    const mats = all.flatMap((t) => t.materials)
    expect({
      title: rm.title,
      templateId: rm.templateId,
      templateVersion: rm.templateVersion,
      topics: rm.topics.length,
      subtopics: all.length - rm.topics.length,
      materials: mats.length,
      statuses: [...new Set(all.map((t) => t.status))],
      anyDone: mats.some((m) => m.isDone),
      firstTopic: rm.topics[0].title,
      treesSubtopics: rm.topics[7].subtopics.map((s) => s.title),
      twoSum: rm.topics[1].materials.find((m) => m.title === 'Two Sum'),
    }).toMatchObject({
      title: 'DSA',
      templateId: 'dsa',
      templateVersion: 1,
      topics: 16,
      subtopics: 7,
      materials: 73,
      statuses: ['not_started'],
      anyDone: false,
      firstTopic: 'Big-O & Complexity',
      treesSubtopics: ['Traversals (DFS & BFS)', 'Binary Search Trees'],
      twoSum: {
        kind: 'exercise',
        url: 'https://leetcode.com/problems/two-sum/',
        source: 'LeetCode',
        meta: 'Easy',
      },
    })
  })
  it('Starting again uses the first free "(n)" suffix', async () => {
    const u = await freshUser()
    await startRoadmapTemplate(u, { templateId: 'system-design' })
    await createRoadmap(u, { title: 'System Design (3)' })
    await startRoadmapTemplate(u, { templateId: 'system-design' })
    await startRoadmapTemplate(u, { templateId: 'system-design' })
    expect((await listRoadmaps(u)).map((r) => r.title)).toEqual([
      'System Design',
      'System Design (3)',
      'System Design (2)',
      'System Design (4)',
    ])
  })
  it('an unknown Template → NOT_FOUND', async () => {
    const u = await freshUser()
    expect(
      await errorCode(
        startRoadmapTemplate(u, { templateId: 'ml-fundamentals' }),
      ),
    ).toBe('NOT_FOUND')
    expect(await listRoadmaps(u)).toEqual([])
  })
  it('Start at 50 Roadmaps → LIMIT_REACHED and writes nothing', async () => {
    const u = await freshUser()
    for (let i = 1; i <= 50; i++) await createRoadmap(u, { title: `R${i}` })
    expect(
      await errorCode(startRoadmapTemplate(u, { templateId: 'dsa' })),
    ).toBe('LIMIT_REACHED')
    const list = await listRoadmaps(u)
    expect([list.length, list.some((r) => r.templateId === 'dsa')]).toEqual([
      50,
      false,
    ])
  })
  it("listRoadmapTemplates shows Topic counts and only this User's copies", async () => {
    const u = await freshUser()
    const other = await freshUser()
    const mine = await startRoadmapTemplate(u, { templateId: 'ai-engineering' })
    await startRoadmapTemplate(other, { templateId: 'ai-engineering' })
    await startRoadmapTemplate(other, { templateId: 'dsa' })
    const list = await listRoadmapTemplates(u)
    expect(list.map((t) => [t.id, t.title, t.topicCount, t.copies])).toEqual([
      ['dsa', 'DSA', 16, []],
      ['system-design', 'System Design', 14, []],
      [
        'ai-engineering',
        'AI Development',
        14,
        [{ id: mine.id, title: 'AI Development' }],
      ],
    ])
  })
})
