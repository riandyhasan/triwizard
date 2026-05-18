// Application CRUD + stage transitions. Every query is scoped to
// context.userId (injected by authMiddleware — never from client input).
import { createServerFn } from '@tanstack/react-start'
import {
  and,
  asc,
  desc,
  eq,
  gt,
  ilike,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
} from 'drizzle-orm'
import { db } from '@/db'
import { applications, stageTransitions } from '@/db/app-schema'
import { authMiddleware } from '@/server/middleware/auth'
import { ALLOWED_TRANSITIONS, type Stage } from '@/lib/pipeline'
import {
  bulkUpdateStageSchema,
  createApplicationSchema,
  idParamSchema,
  listApplicationsSchema,
  setTagsSchema,
  toggleFavoriteSchema,
  transitionStageSchema,
  updateApplicationSchema,
} from '@/lib/validators'

const RESTORE_WINDOW_DAYS = 30

export const getApplications = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(listApplicationsSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    const conditions = [eq(applications.userId, userId)]

    if (data.view === 'trash') {
      conditions.push(isNotNull(applications.deletedAt))
    } else {
      conditions.push(isNull(applications.deletedAt))
    }
    if (data.stage) conditions.push(eq(applications.currentStage, data.stage))
    if (data.jobType) conditions.push(eq(applications.jobType, data.jobType))
    if (data.favoritesOnly) conditions.push(eq(applications.isFavorite, true))
    if (data.tag) {
      conditions.push(sql`${data.tag} = ANY(${applications.tags})`)
    }
    if (data.search) {
      const like = `%${data.search}%`
      conditions.push(
        or(
          ilike(applications.company, like),
          ilike(applications.role, like),
        )!,
      )
    }

    const where = and(...conditions)
    const sortCol = {
      appliedAt: applications.appliedAt,
      company: applications.company,
      role: applications.role,
      currentStage: applications.currentStage,
      updatedAt: applications.updatedAt,
    }[data.sortBy]
    const orderBy = data.sortDir === 'asc' ? asc(sortCol) : desc(sortCol)

    const [{ count }] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(applications)
      .where(where)

    const items = await db
      .select()
      .from(applications)
      .where(where)
      .orderBy(orderBy)
      .limit(data.pageSize)
      .offset((data.page - 1) * data.pageSize)

    return {
      items,
      total: count,
      page: data.page,
      pageSize: data.pageSize,
      pageCount: Math.max(1, Math.ceil(count / data.pageSize)),
    }
  })

export const getApplicationOptions = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    db
      .select({
        id: applications.id,
        company: applications.company,
        role: applications.role,
      })
      .from(applications)
      .where(
        and(
          eq(applications.userId, context.userId),
          isNull(applications.deletedAt),
        ),
      )
      .orderBy(asc(applications.company))
      .limit(500),
  )

export const getApplication = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(idParamSchema)
  .handler(async ({ data, context }) => {
    const row = await db.query.applications.findFirst({
      where: and(
        eq(applications.id, data.id),
        eq(applications.userId, context.userId),
      ),
      with: {
        transitions: {
          orderBy: (t, { asc: a }) => [a(t.transitionedAt)],
        },
        documents: true,
        currentCustomStage: true,
      },
    })
    if (!row) throw new Error('NOT_FOUND')
    return row
  })

export const createApplication = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(createApplicationSchema)
  .handler(async ({ data, context }) => {
    const [row] = await db
      .insert(applications)
      .values({
        userId: context.userId,
        company: data.company,
        role: data.role,
        url: data.url ?? null,
        jobType: data.jobType,
        location: data.location ?? null,
        salaryMin: data.salaryMin ?? null,
        salaryMax: data.salaryMax ?? null,
        tags: data.tags,
        notes: data.notes ?? null,
        appliedAt: data.appliedAt,
      })
      .returning()
    return row
  })

export const updateApplication = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(updateApplicationSchema)
  .handler(async ({ data, context }) => {
    const [row] = await db
      .update(applications)
      .set({ ...data.patch, updatedAt: new Date() })
      .where(
        and(
          eq(applications.id, data.id),
          eq(applications.userId, context.userId),
          isNull(applications.deletedAt),
        ),
      )
      .returning()
    if (!row) throw new Error('NOT_FOUND')
    return row
  })

export const deleteApplication = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(idParamSchema)
  .handler(async ({ data, context }) => {
    const [row] = await db
      .update(applications)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(applications.id, data.id),
          eq(applications.userId, context.userId),
          isNull(applications.deletedAt),
        ),
      )
      .returning({ id: applications.id })
    if (!row) throw new Error('NOT_FOUND')
    return { id: row.id }
  })

export const restoreApplication = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(idParamSchema)
  .handler(async ({ data, context }) => {
    const cutoff = new Date(
      Date.now() - RESTORE_WINDOW_DAYS * 24 * 60 * 60 * 1000,
    )
    const [row] = await db
      .update(applications)
      .set({ deletedAt: null, updatedAt: new Date() })
      .where(
        and(
          eq(applications.id, data.id),
          eq(applications.userId, context.userId),
          isNotNull(applications.deletedAt),
          gt(applications.deletedAt, cutoff),
        ),
      )
      .returning({ id: applications.id })
    if (!row) throw new Error('NOT_RESTORABLE')
    return { id: row.id }
  })

export const toggleFavorite = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(toggleFavoriteSchema)
  .handler(async ({ data, context }) => {
    await db
      .update(applications)
      .set({ isFavorite: data.isFavorite, updatedAt: new Date() })
      .where(
        and(
          eq(applications.id, data.id),
          eq(applications.userId, context.userId),
        ),
      )
    return { id: data.id, isFavorite: data.isFavorite }
  })

export const setTags = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(setTagsSchema)
  .handler(async ({ data, context }) => {
    await db
      .update(applications)
      .set({ tags: data.tags, updatedAt: new Date() })
      .where(
        and(
          eq(applications.id, data.id),
          eq(applications.userId, context.userId),
        ),
      )
    return { id: data.id, tags: data.tags }
  })

export const transitionStage = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(transitionStageSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    return db.transaction(async (tx) => {
      const [app] = await tx
        .select()
        .from(applications)
        .where(
          and(
            eq(applications.id, data.applicationId),
            eq(applications.userId, userId),
            isNull(applications.deletedAt),
          ),
        )
        .for('update')
      if (!app) throw new Error('NOT_FOUND')

      if (data.toStage) {
        const fromIsCanonical = app.currentCustomStageId == null
        const allowed = fromIsCanonical
          ? ALLOWED_TRANSITIONS[app.currentStage as Stage]
          : null
        // From a custom stage any canonical stage is allowed; from a
        // canonical stage enforce the adjacency map.
        if (
          fromIsCanonical &&
          allowed &&
          !allowed.includes(data.toStage) &&
          data.toStage !== app.currentStage
        ) {
          throw new Error('ILLEGAL_TRANSITION')
        }
      }

      await tx.insert(stageTransitions).values({
        applicationId: app.id,
        userId,
        fromStage: app.currentCustomStageId ? null : app.currentStage,
        fromCustomStageId: app.currentCustomStageId,
        toStage: data.toStage ?? null,
        toCustomStageId: data.toCustomStageId ?? null,
        notes: data.notes ?? null,
        transitionedAt: data.transitionedAt ?? new Date(),
      })

      const [updated] = await tx
        .update(applications)
        .set({
          currentStage: data.toStage ?? app.currentStage,
          currentCustomStageId: data.toCustomStageId ?? null,
          updatedAt: new Date(),
        })
        .where(eq(applications.id, app.id))
        .returning()
      return updated
    })
  })

export const bulkUpdateStage = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(bulkUpdateStageSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    return db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(applications)
        .where(
          and(
            inArray(applications.id, data.ids),
            eq(applications.userId, userId),
            isNull(applications.deletedAt),
          ),
        )
        .for('update')

      for (const app of rows) {
        await tx.insert(stageTransitions).values({
          applicationId: app.id,
          userId,
          fromStage: app.currentCustomStageId ? null : app.currentStage,
          fromCustomStageId: app.currentCustomStageId,
          toStage: data.toStage,
          toCustomStageId: null,
          notes: data.notes ?? null,
          transitionedAt: new Date(),
        })
      }

      if (rows.length > 0) {
        await tx
          .update(applications)
          .set({
            currentStage: data.toStage,
            currentCustomStageId: null,
            updatedAt: new Date(),
          })
          .where(
            and(
              inArray(
                applications.id,
                rows.map((r) => r.id),
              ),
              eq(applications.userId, userId),
            ),
          )
      }
      return { updated: rows.length }
    })
  })
