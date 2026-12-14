// Data Export (FR-ACC-1, FR-LRN-13): everything the User owns, as JSON.
import { eq } from 'drizzle-orm'
import { db } from '#/db'
import {
  applications,
  customStages,
  documents,
  materials,
  roadmaps,
  stageTransitions,
  topicLinks,
  topics,
  user,
} from '#/db/schema'

export async function exportUserData(userId: string) {
  const [me] = await db.select().from(user).where(eq(user.id, userId))
  const apps = await db
    .select()
    .from(applications)
    .where(eq(applications.userId, userId))
  const transitions = await db
    .select()
    .from(stageTransitions)
    .where(eq(stageTransitions.userId, userId))
  const docs = await db
    .select()
    .from(documents)
    .where(eq(documents.userId, userId))
  const stages = await db
    .select()
    .from(customStages)
    .where(eq(customStages.userId, userId))
  // Learning (FR-LRN-13).
  const learning = {
    roadmaps: await db
      .select()
      .from(roadmaps)
      .where(eq(roadmaps.userId, userId)),
    topics: await db.select().from(topics).where(eq(topics.userId, userId)),
    materials: await db
      .select()
      .from(materials)
      .where(eq(materials.userId, userId)),
    topicLinks: await db
      .select()
      .from(topicLinks)
      .where(eq(topicLinks.userId, userId)),
  }

  return {
    exportedAt: new Date().toISOString(),
    user: me ?? null,
    applications: apps,
    stageTransitions: transitions,
    documents: docs, // metadata only; files via the download route
    customStages: stages,
    ...learning,
  }
}
