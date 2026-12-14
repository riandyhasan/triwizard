// Topic service (FR-LRN-2, 3): Topics and one level of Subtopics.
import { and, count, eq, isNull, max } from 'drizzle-orm'
import { db } from '#/db'
import { roadmaps, topics } from '#/db/schema'
import { LEARNING_LIMITS } from '#/lib/learning'
import type { TopicStatus } from '#/lib/learning'
import { assertExactSet } from './order'

function siblingsOf(roadmapId: string, parentTopicId: string | null) {
  return and(
    eq(topics.roadmapId, roadmapId),
    parentTopicId
      ? eq(topics.parentTopicId, parentTopicId)
      : isNull(topics.parentTopicId),
  )
}

export async function createTopic(
  userId: string,
  input: {
    roadmapId: string
    parentTopicId?: string | null
    title: string
    description?: string | null
  },
) {
  return db.transaction(async (tx) => {
    // Locking the Roadmap row serializes Topic creation per Roadmap.
    const [roadmap] = await tx
      .select({ id: roadmaps.id })
      .from(roadmaps)
      .where(and(eq(roadmaps.id, input.roadmapId), eq(roadmaps.userId, userId)))
      .for('update')
    if (!roadmap) throw new Error('NOT_FOUND')
    const [{ n }] = await tx
      .select({ n: count() })
      .from(topics)
      .where(eq(topics.roadmapId, input.roadmapId))
    if (n >= LEARNING_LIMITS.topicsPerRoadmap) throw new Error('LIMIT_REACHED')
    if (input.parentTopicId) {
      const [parent] = await tx
        .select({ parentTopicId: topics.parentTopicId })
        .from(topics)
        .where(
          and(
            eq(topics.id, input.parentTopicId),
            eq(topics.roadmapId, input.roadmapId),
            eq(topics.userId, userId),
          ),
        )
      // Missing (other Roadmap / other User) or itself a Subtopic.
      if (!parent || parent.parentTopicId) throw new Error('INVALID_PARENT')
    }
    const [{ maxOrder }] = await tx
      .select({ maxOrder: max(topics.sortOrder) })
      .from(topics)
      .where(siblingsOf(input.roadmapId, input.parentTopicId ?? null))
    const [row] = await tx
      .insert(topics)
      .values({
        userId,
        roadmapId: input.roadmapId,
        parentTopicId: input.parentTopicId ?? null,
        sortOrder: (maxOrder ?? -1) + 1,
        title: input.title,
        description: input.description ?? null,
      })
      .returning({ id: topics.id })
    return row
  })
}

export async function updateTopic(
  userId: string,
  input: {
    id: string
    title?: string
    description?: string | null
    status?: TopicStatus
  },
) {
  const [row] = await db
    .update(topics)
    .set({
      title: input.title,
      description: input.description,
      status: input.status,
      updatedAt: new Date(),
    })
    .where(and(eq(topics.id, input.id), eq(topics.userId, userId)))
    .returning({ id: topics.id })
  if (!row) throw new Error('NOT_FOUND')
  return row
}

/** Permanent; FK cascade removes Subtopics, Materials and Topic Links. */
export async function deleteTopic(userId: string, input: { id: string }) {
  const [row] = await db
    .delete(topics)
    .where(and(eq(topics.id, input.id), eq(topics.userId, userId)))
    .returning({ id: topics.id })
  if (!row) throw new Error('NOT_FOUND')
  return row
}

export async function reorderTopics(
  userId: string,
  input: { roadmapId: string; parentTopicId: string | null; ids: string[] },
) {
  await db.transaction(async (tx) => {
    const [roadmap] = await tx
      .select({ id: roadmaps.id })
      .from(roadmaps)
      .where(and(eq(roadmaps.id, input.roadmapId), eq(roadmaps.userId, userId)))
      .for('update')
    if (!roadmap) throw new Error('NOT_FOUND')
    const siblings = await tx
      .select({ id: topics.id })
      .from(topics)
      .where(siblingsOf(input.roadmapId, input.parentTopicId))
    assertExactSet(
      siblings.map((t) => t.id),
      input.ids,
    )
    for (const [i, id] of input.ids.entries()) {
      await tx
        .update(topics)
        .set({ sortOrder: i })
        .where(and(eq(topics.id, id), eq(topics.userId, userId)))
    }
  })
}
