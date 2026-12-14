// Material service (FR-LRN-4, 5): Read / Video / Exercise links and Notes.
import { and, count, eq, max, not } from 'drizzle-orm'
import { db } from '#/db'
import { materials, topics } from '#/db/schema'
import { assertExactSet } from './order'
import type { Tx } from './locks'
import { LEARNING_LIMITS, isHttpUrl } from '#/lib/learning'
import type { MaterialKind } from '#/lib/learning'

export type MaterialInput = {
  topicId: string
  kind: MaterialKind
  title: string
  url?: string | null
  body?: string | null
  source?: string | null
  meta?: string | null
}

/** Mirrors the DB check materials_kind_fields_chk with domain error codes. */
function assertKindFields(
  kind: MaterialKind,
  url: string | null,
  body: string | null,
) {
  if (kind === 'note') {
    if (url !== null || body === null) throw new Error('INVALID_MATERIAL')
    return
  }
  if (url === null || !isHttpUrl(url)) throw new Error('INVALID_URL')
  if (body !== null) throw new Error('INVALID_MATERIAL')
}

export async function createMaterial(userId: string, input: MaterialInput) {
  assertKindFields(input.kind, input.url ?? null, input.body ?? null)
  return db.transaction(async (tx) => {
    await lockOwnedTopic(tx, userId, input.topicId)
    const [{ n }] = await tx
      .select({ n: count() })
      .from(materials)
      .where(eq(materials.topicId, input.topicId))
    if (n >= LEARNING_LIMITS.materialsPerTopic) throw new Error('LIMIT_REACHED')
    const [{ maxOrder }] = await tx
      .select({ maxOrder: max(materials.sortOrder) })
      .from(materials)
      .where(eq(materials.topicId, input.topicId))
    const [row] = await tx
      .insert(materials)
      .values({
        userId,
        topicId: input.topicId,
        kind: input.kind,
        title: input.title,
        url: input.url ?? null,
        body: input.body ?? null,
        source: input.source ?? null,
        meta: input.meta ?? null,
        sortOrder: (maxOrder ?? -1) + 1,
      })
      .returning({ id: materials.id })
    return row
  })
}

/** Lock the User's Topic row (serializes per-Topic limits) or NOT_FOUND. */
async function lockOwnedTopic(tx: Tx, userId: string, topicId: string) {
  const [topic] = await tx
    .select({ id: topics.id })
    .from(topics)
    .where(and(eq(topics.id, topicId), eq(topics.userId, userId)))
    .for('update')
  if (!topic) throw new Error('NOT_FOUND')
  return topic
}

export type MaterialPatch = {
  id: string
  title?: string
  url?: string | null
  body?: string | null
  source?: string | null
  meta?: string | null
}

export async function updateMaterial(userId: string, input: MaterialPatch) {
  await db.transaction(async (tx) => {
    const [current] = await tx
      .select()
      .from(materials)
      .where(and(eq(materials.id, input.id), eq(materials.userId, userId)))
      .for('update')
    if (!current) throw new Error('NOT_FOUND')
    // Kind is fixed; validate the merged fields against it.
    assertKindFields(
      current.kind,
      input.url === undefined ? current.url : input.url,
      input.body === undefined ? current.body : input.body,
    )
    await tx
      .update(materials)
      .set({
        title: input.title,
        url: input.url,
        body: input.body,
        source: input.source,
        meta: input.meta,
        updatedAt: new Date(),
      })
      .where(eq(materials.id, input.id))
  })
}

export async function deleteMaterial(userId: string, input: { id: string }) {
  const [row] = await db
    .delete(materials)
    .where(and(eq(materials.id, input.id), eq(materials.userId, userId)))
    .returning({ id: materials.id })
  if (!row) throw new Error('NOT_FOUND')
  return row
}

export async function reorderMaterials(
  userId: string,
  input: { topicId: string; ids: string[] },
) {
  await db.transaction(async (tx) => {
    await lockOwnedTopic(tx, userId, input.topicId)
    const siblings = await tx
      .select({ id: materials.id })
      .from(materials)
      .where(eq(materials.topicId, input.topicId))
    assertExactSet(
      siblings.map((m) => m.id),
      input.ids,
    )
    for (const [i, id] of input.ids.entries()) {
      await tx
        .update(materials)
        .set({ sortOrder: i })
        .where(and(eq(materials.id, id), eq(materials.userId, userId)))
    }
  })
}

export async function toggleMaterialDone(
  userId: string,
  input: { id: string },
) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(materials)
      .set({ isDone: not(materials.isDone), updatedAt: new Date() })
      .where(and(eq(materials.id, input.id), eq(materials.userId, userId)))
      .returning({ isDone: materials.isDone, topicId: materials.topicId })
    if (!row) throw new Error('NOT_FOUND')
    // Auto status: only Not started → Learning, never anything else.
    if (row.isDone) {
      await tx
        .update(topics)
        .set({ status: 'learning', updatedAt: new Date() })
        .where(
          and(eq(topics.id, row.topicId), eq(topics.status, 'not_started')),
        )
    }
  })
}
