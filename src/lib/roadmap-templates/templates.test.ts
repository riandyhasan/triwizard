import { describe, expect, it } from 'vitest'
import { ROADMAP_TEMPLATES } from './index'
import { templateSchema } from './schema'

const link = { kind: 'read', title: 'L', url: 'https://example.com' }
function fixture(patch: { topics?: unknown[] } = {}) {
  return {
    id: 'x',
    version: 1,
    title: 'X',
    description: 'd',
    topics: [{ title: 'T', materials: [link], subtopics: [] }],
    ...patch,
  }
}
const isValid = (t: unknown) => templateSchema.safeParse(t).success

describe('Roadmap Templates', () => {
  it('ships DSA, System Design and AI Development', () => {
    expect(ROADMAP_TEMPLATES.map((t) => t.id)).toEqual([
      'dsa',
      'system-design',
      'ai-engineering',
    ])
  })
  it('templateSchema refuses a non-http(s) URL', () => {
    expect(isValid(fixture())).toBe(true)
    const bad = { ...link, url: 'javascript:alert(1)' }
    expect(
      isValid(
        fixture({ topics: [{ title: 'T', materials: [bad], subtopics: [] }] }),
      ),
    ).toBe(false)
  })
  it('templateSchema refuses a Note Material', () => {
    const note = { ...link, kind: 'note' }
    expect(
      isValid(
        fixture({ topics: [{ title: 'T', materials: [note], subtopics: [] }] }),
      ),
    ).toBe(false)
  })
  it('templateSchema refuses a Subtopic with its own Subtopics (depth > 2)', () => {
    const deep = {
      title: 'S',
      materials: [],
      subtopics: [{ title: 'SS', materials: [] }],
    }
    expect(
      isValid(
        fixture({ topics: [{ title: 'T', materials: [], subtopics: [deep] }] }),
      ),
    ).toBe(false)
  })
  it('templateSchema refuses more than 50 Materials on a Topic', () => {
    const topic = (n: number) => ({
      title: 'T',
      materials: Array(n).fill(link),
      subtopics: [],
    })
    expect(isValid(fixture({ topics: [topic(50)] }))).toBe(true)
    expect(isValid(fixture({ topics: [topic(51)] }))).toBe(false)
  })
  it('templateSchema refuses more than 200 Topics, Subtopics included', () => {
    const sub = { title: 'S', materials: [] }
    // 100 Topics with 1 Subtopic each = 200; one more Topic = 201.
    const topics = Array.from({ length: 100 }, () => ({
      title: 'T',
      materials: [],
      subtopics: [sub],
    }))
    expect(isValid(fixture({ topics }))).toBe(true)
    const tooMany = [...topics, { title: 'T', materials: [], subtopics: [] }]
    expect(isValid(fixture({ topics: tooMany }))).toBe(false)
  })
  it('templateSchema refuses an empty or over-200-character title', () => {
    const long = 'x'.repeat(201)
    expect(isValid({ ...fixture(), title: '' })).toBe(false)
    expect(
      isValid(
        fixture({ topics: [{ title: long, materials: [], subtopics: [] }] }),
      ),
    ).toBe(false)
    const longLink = { ...link, title: long }
    expect(
      isValid(
        fixture({
          topics: [{ title: 'T', materials: [longLink], subtopics: [] }],
        }),
      ),
    ).toBe(false)
  })
  it.each(ROADMAP_TEMPLATES.map((t) => [t.id, t] as const))(
    'shipped Template %s passes templateSchema',
    (_id, template) => {
      const r = templateSchema.safeParse(template)
      expect(r.success ? [] : r.error.issues).toEqual([])
    },
  )

  it('Topic, Subtopic and Material counts match learning-templates.md', () => {
    const counts = ROADMAP_TEMPLATES.map((t) => [
      t.id,
      t.topics.length,
      t.topics.reduce((n, x) => n + x.subtopics.length, 0),
      t.topics.reduce(
        (n, x) =>
          n +
          x.materials.length +
          x.subtopics.reduce((m, s) => m + s.materials.length, 0),
        0,
      ),
    ])
    expect(counts).toEqual([
      ['dsa', 16, 7, 73],
      ['system-design', 14, 9, 42],
      ['ai-engineering', 14, 0, 41],
    ])
  })
})
