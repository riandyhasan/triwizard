import { describe, expect, it } from 'vitest'
import { createRoadmapSchema, updateTopicSchema } from './learning'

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
