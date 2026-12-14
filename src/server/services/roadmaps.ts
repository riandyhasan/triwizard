// Roadmap service: plain (userId, input) functions behind the Learning server
// fns, scoped by user_id (docs/specs/learning.md, FR-LRN-1).
import { and, asc, count, eq, inArray, max } from 'drizzle-orm'
import { db } from '#/db'
import { materials, roadmaps, topics } from '#/db/schema'
import { LEARNING_LIMITS, roadmapProgress } from '#/lib/learning'
import { lockUser } from './locks'
import { assertExactSet } from './order'

export async function createRoadmap(
  userId: string,
  input: { title: string; description?: string | null },
) {
  return db.transaction(async (tx) => {
    await lockUser(tx, userId)
    const [{ n, maxOrder }] = await tx
      .select({ n: count(), maxOrder: max(roadmaps.sortOrder) })
      .from(roadmaps)
      .where(eq(roadmaps.userId, userId))
    if (n >= LEARNING_LIMITS.roadmapsPerUser) throw new Error('LIMIT_REACHED')
    const [row] = await tx
      .insert(roadmaps)
      .values({
        userId,
        title: input.title,
        description: input.description ?? null,
        sortOrder: (maxOrder ?? -1) + 1,
      })
      .returning({ id: roadmaps.id })
    return row
  })
}

export async function listRoadmaps(userId: string) {
  const rows = await db
    .select()
    .from(roadmaps)
    .where(eq(roadmaps.userId, userId))
    .orderBy(asc(roadmaps.sortOrder), asc(roadmaps.createdAt))
  const statuses = await db
    .select({ roadmapId: topics.roadmapId, status: topics.status })
    .from(topics)
    .where(eq(topics.userId, userId))
  return rows.map((r) => ({
    ...r,
    progress: roadmapProgress(
      statuses.filter((t) => t.roadmapId === r.id).map((t) => t.status),
    ),
  }))
}

export async function updateRoadmap(
  userId: string,
  input: { id: string; title?: string; description?: string | null },
) {
  const [row] = await db
    .update(roadmaps)
    .set({
      title: input.title,
      description: input.description,
      updatedAt: new Date(),
    })
    .where(and(eq(roadmaps.id, input.id), eq(roadmaps.userId, userId)))
    .returning({ id: roadmaps.id })
  if (!row) throw new Error('NOT_FOUND')
  return row
}

export async function deleteRoadmap(userId: string, input: { id: string }) {
  const [row] = await db
    .delete(roadmaps)
    .where(and(eq(roadmaps.id, input.id), eq(roadmaps.userId, userId)))
    .returning({ id: roadmaps.id })
  if (!row) throw new Error('NOT_FOUND')
  return row
}

export async function reorderRoadmaps(
  userId: string,
  input: { ids: string[] },
) {
  await db.transaction(async (tx) => {
    const current = await tx
      .select({ id: roadmaps.id })
      .from(roadmaps)
      .where(eq(roadmaps.userId, userId))
      .for('update')
    assertExactSet(
      current.map((r) => r.id),
      input.ids,
    )
    for (const [i, id] of input.ids.entries()) {
      await tx
        .update(roadmaps)
        .set({ sortOrder: i })
        .where(and(eq(roadmaps.id, id), eq(roadmaps.userId, userId)))
    }
  })
}

export async function getRoadmap(userId: string, input: { id: string }) {
  const [roadmap] = await db
    .select()
    .from(roadmaps)
    .where(and(eq(roadmaps.id, input.id), eq(roadmaps.userId, userId)))
  if (!roadmap) throw new Error('NOT_FOUND')
  const rows = await db
    .select()
    .from(topics)
    .where(and(eq(topics.roadmapId, input.id), eq(topics.userId, userId)))
    .orderBy(asc(topics.sortOrder), asc(topics.createdAt))
  const mats = await db
    .select()
    .from(materials)
    .where(
      and(
        eq(materials.userId, userId),
        inArray(
          materials.topicId,
          rows.map((t) => t.id),
        ),
      ),
    )
    .orderBy(asc(materials.sortOrder), asc(materials.createdAt))
  const tree = rows
    .filter((t) => t.parentTopicId === null)
    .map((t) => ({
      ...t,
      materials: mats.filter((m) => m.topicId === t.id),
      subtopics: rows
        .filter((s) => s.parentTopicId === t.id)
        .map((s) => ({
          ...s,
          materials: mats.filter((m) => m.topicId === s.id),
        })),
    }))
  return {
    ...roadmap,
    progress: roadmapProgress(rows.map((t) => t.status)),
    topics: tree,
  }
}
