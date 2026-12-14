// Topic Links (FR-LRN-9, 10, 11): "this Topic is prep for this Application".
// Both ends must belong to the User, else NOT_FOUND.
import { and, asc, eq, ilike, isNull } from 'drizzle-orm'
import { db } from '#/db'
import { applications, roadmaps, topicLinks, topics } from '#/db/schema'
import type { TopicStatus } from '#/lib/learning'

type Pair = { topicId: string; applicationId: string }

async function assertOwnsPair(
  userId: string,
  input: Pair,
  opts: { allowTrashed: boolean },
) {
  const [topic] = await db
    .select({ id: topics.id })
    .from(topics)
    .where(and(eq(topics.id, input.topicId), eq(topics.userId, userId)))
  if (!topic) throw new Error('NOT_FOUND')
  const [application] = await db
    .select({ id: applications.id })
    .from(applications)
    .where(
      and(
        eq(applications.id, input.applicationId),
        eq(applications.userId, userId),
        opts.allowTrashed ? undefined : isNull(applications.deletedAt),
      ),
    )
  if (!application) throw new Error('NOT_FOUND')
}

/** Idempotent: linking an existing pair is a no-op. */
export async function linkTopic(userId: string, input: Pair) {
  await assertOwnsPair(userId, input, { allowTrashed: false })
  await db
    .insert(topicLinks)
    .values({ userId, ...input })
    .onConflictDoNothing()
}

/** Unlinking a pair that isn't linked is a no-op. */
export async function unlinkTopic(userId: string, input: Pair) {
  await assertOwnsPair(userId, input, { allowTrashed: true })
  await db
    .delete(topicLinks)
    .where(
      and(
        eq(topicLinks.topicId, input.topicId),
        eq(topicLinks.applicationId, input.applicationId),
        eq(topicLinks.userId, userId),
      ),
    )
}

/** Prep panel: the Application's linked Topics, grouped by Roadmap. */
export async function getApplicationPrep(
  userId: string,
  input: { applicationId: string },
) {
  const [application] = await db
    .select({ id: applications.id })
    .from(applications)
    .where(
      and(
        eq(applications.id, input.applicationId),
        eq(applications.userId, userId),
        isNull(applications.deletedAt),
      ),
    )
  if (!application) throw new Error('NOT_FOUND')
  const rows = await db
    .select({
      roadmapId: roadmaps.id,
      roadmapTitle: roadmaps.title,
      id: topics.id,
      title: topics.title,
      status: topics.status,
    })
    .from(topicLinks)
    .innerJoin(topics, eq(topics.id, topicLinks.topicId))
    .innerJoin(roadmaps, eq(roadmaps.id, topics.roadmapId))
    .where(
      and(
        eq(topicLinks.applicationId, input.applicationId),
        eq(topicLinks.userId, userId),
      ),
    )
    .orderBy(
      asc(roadmaps.sortOrder),
      asc(topics.sortOrder),
      asc(topics.createdAt),
    )
  const groups = new Map<
    string,
    {
      roadmapId: string
      roadmapTitle: string
      done: number
      total: number
      topics: Array<{ id: string; title: string; status: TopicStatus }>
    }
  >()
  for (const r of rows) {
    const g = groups.get(r.roadmapId) ?? {
      roadmapId: r.roadmapId,
      roadmapTitle: r.roadmapTitle,
      done: 0,
      total: 0,
      topics: [],
    }
    g.topics.push({ id: r.id, title: r.title, status: r.status })
    g.total++
    if (r.status === 'done') g.done++
    groups.set(r.roadmapId, g)
  }
  return [...groups.values()]
}

/** Escape LIKE wildcards so the query matches literally (default escape is \\). */
function escapeLike(q: string) {
  return q.replace(/[\\%_]/g, (c) => `\\${c}`)
}

/** Picker search: Topic title ILIKE across the User's Roadmaps, at most 50. */
export async function searchTopics(userId: string, input: { query: string }) {
  return db
    .select({
      id: topics.id,
      title: topics.title,
      status: topics.status,
      roadmapId: roadmaps.id,
      roadmapTitle: roadmaps.title,
    })
    .from(topics)
    .innerJoin(roadmaps, eq(roadmaps.id, topics.roadmapId))
    .where(
      and(
        eq(topics.userId, userId),
        ilike(topics.title, `%${escapeLike(input.query)}%`),
      ),
    )
    .orderBy(asc(roadmaps.sortOrder), asc(topics.title))
    .limit(50)
}
