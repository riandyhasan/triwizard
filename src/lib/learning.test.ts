import { describe, expect, it } from 'vitest'
import {
  createMaterialSchema,
  createRoadmapSchema,
  roadmapProgress,
  updateTopicSchema,
} from './learning'

describe('createRoadmapSchema', () => {
  it('a Roadmap title must be 1–200 characters', () => {
    expect(createRoadmapSchema.safeParse({ title: '' }).success).toBe(false)
    expect(
      createRoadmapSchema.safeParse({ title: 'x'.repeat(201) }).success,
    ).toBe(false)
    expect(
      createRoadmapSchema.safeParse({ title: 'x'.repeat(200) }).success,
    ).toBe(true)
  })
  it('a Roadmap description is optional and at most 2,000 characters', () => {
    expect(createRoadmapSchema.safeParse({ title: 'T' }).success).toBe(true)
    expect(
      createRoadmapSchema.safeParse({ title: 'T', description: null }).success,
    ).toBe(true)
    const long = { title: 'T', description: 'x'.repeat(2001) }
    expect(createRoadmapSchema.safeParse(long).success).toBe(false)
  })
})

describe('updateTopicSchema', () => {
  it('accepts the four Topic Statuses and refuses anything else', () => {
    const id = '00000000-0000-4000-8000-000000000000'
    for (const status of ['not_started', 'learning', 'done', 'skipped']) {
      expect(updateTopicSchema.safeParse({ id, status }).success).toBe(true)
    }
    expect(
      updateTopicSchema.safeParse({ id, status: 'archived' }).success,
    ).toBe(false)
  })
})

describe('createMaterialSchema', () => {
  const topicId = '00000000-0000-4000-8000-000000000000'
  const ok = { topicId, kind: 'read', title: 'T', url: 'https://a.dev' }
  const valid = (patch: object) =>
    createMaterialSchema.safeParse({ ...ok, ...patch }).success

  it('Material field lengths follow the spec', () => {
    expect(valid({})).toBe(true)
    expect(valid({ url: `https://a.dev/${'x'.repeat(2048)}` })).toBe(false)
    expect(valid({ source: 'x'.repeat(101) })).toBe(false)
    expect(valid({ meta: 'x'.repeat(101) })).toBe(false)
    expect(valid({ kind: 'note', url: null, body: 'x'.repeat(20000) })).toBe(
      true,
    )
    expect(valid({ kind: 'note', url: null, body: 'x'.repeat(20001) })).toBe(
      false,
    )
    expect(valid({ kind: 'pdf' })).toBe(false)
  })
})

describe('roadmapProgress', () => {
  it('4 Topics with 1 Done and 1 Skipped is 33%', () => {
    expect(
      roadmapProgress(['done', 'skipped', 'learning', 'not_started']),
    ).toEqual({
      done: 1,
      counted: 3,
      percent: 33,
    })
  })
  it('0 Topics, or all Skipped, has no percentage (shown as —)', () => {
    expect(roadmapProgress([]).percent).toBeNull()
    expect(roadmapProgress(['skipped', 'skipped']).percent).toBeNull()
  })
})
