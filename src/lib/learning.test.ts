import { describe, expect, it } from 'vitest'
import { createRoadmapSchema } from './learning'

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
