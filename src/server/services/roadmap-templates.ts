// Roadmap Templates (FR-LRN-7, 8): Start copies a Template into the User's
// own Roadmap in one transaction (ADR-0001).
import { db } from '#/db'
import { and, asc, eq, isNotNull } from 'drizzle-orm'
import { materials, roadmaps, topics } from '#/db/schema'
import { nextCopyTitle } from '#/lib/learning'
import { ROADMAP_TEMPLATES, findTemplate } from '#/lib/roadmap-templates'
import type { TemplateMaterial } from '#/lib/roadmap-templates/schema'
import { insertRoadmap } from './roadmaps'

export async function startRoadmapTemplate(
  userId: string,
  input: { templateId: string },
) {
  const template = findTemplate(input.templateId)
  if (!template) throw new Error('NOT_FOUND')

  return db.transaction(async (tx) => {
    const roadmap = await insertRoadmap(tx, userId, {
      title: (existing) => nextCopyTitle(template.title, existing),
      description: template.description,
      templateId: template.id,
      templateVersion: template.version,
    })

    // Ids are generated here so the whole tree goes in as three bulk inserts.
    const topicRows: (typeof topics.$inferInsert)[] = []
    const materialRows: (typeof materials.$inferInsert)[] = []
    const addMaterials = (topicId: string, list: TemplateMaterial[]) =>
      list.forEach((m, i) =>
        materialRows.push({
          userId,
          topicId,
          kind: m.kind,
          title: m.title,
          url: m.url,
          source: m.source ?? null,
          meta: m.meta ?? null,
          sortOrder: i,
        }),
      )
    const subtopicRows: (typeof topics.$inferInsert)[] = []
    template.topics.forEach((t, i) => {
      const id = crypto.randomUUID()
      topicRows.push({
        id,
        userId,
        roadmapId: roadmap.id,
        title: t.title,
        sortOrder: i,
      })
      addMaterials(id, t.materials)
      t.subtopics.forEach((s, j) => {
        const subId = crypto.randomUUID()
        subtopicRows.push({
          id: subId,
          userId,
          roadmapId: roadmap.id,
          parentTopicId: id,
          title: s.title,
          sortOrder: j,
        })
        addMaterials(subId, s.materials)
      })
    })
    await tx.insert(topics).values(topicRows)
    if (subtopicRows.length) await tx.insert(topics).values(subtopicRows)
    if (materialRows.length) await tx.insert(materials).values(materialRows)
    return roadmap
  })
}

/** The gallery: each Template with its top-level Topic count and the User's copies. */
export async function listRoadmapTemplates(userId: string) {
  const copies = await db
    .select({
      id: roadmaps.id,
      title: roadmaps.title,
      templateId: roadmaps.templateId,
    })
    .from(roadmaps)
    .where(and(eq(roadmaps.userId, userId), isNotNull(roadmaps.templateId)))
    .orderBy(asc(roadmaps.sortOrder), asc(roadmaps.createdAt))
  return ROADMAP_TEMPLATES.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    version: t.version,
    topicCount: t.topics.length,
    copies: copies
      .filter((c) => c.templateId === t.id)
      .map(({ id, title }) => ({ id, title })),
  }))
}
