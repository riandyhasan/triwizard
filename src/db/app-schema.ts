// Application domain schema. App tables use snake_case columns (Postgres
// convention); FKs reference the Better Auth `user` table (TEXT cuid2 id).
import { relations, sql } from 'drizzle-orm'
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { user } from './auth-schema'

/* ------------------------------- Enums --------------------------------- */

export const stageEnum = pgEnum('stage', [
  'applied',
  'online_assessment',
  'recruiter_screen',
  'first_round',
  'final_interview',
  'offer',
  'rejected_ghosted',
  'cancelled_by_me',
])

export const jobTypeEnum = pgEnum('job_type', [
  'full_time',
  'part_time',
  'contract',
  'internship',
])

export const fileTypeEnum = pgEnum('file_type', [
  'resume',
  'cover_letter',
  'other',
])

/* -------------------------- Custom stages ------------------------------ */
// User-defined intermediate stages for non-standard pipelines. Kept out of
// the pg enum so adding one never requires a migration. Anchored after a
// canonical stage for Sankey/funnel ordering.

export const customStages = pgTable(
  'custom_stages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    anchorAfterStage: stageEnum('anchor_after_stage').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    isTerminal: boolean('is_terminal').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('custom_stages_user_idx').on(t.userId)],
)

/* --------------------------- Applications ------------------------------ */

export const applications = pgTable(
  'applications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    company: text('company').notNull(),
    role: text('role').notNull(),
    url: text('url'),
    jobType: jobTypeEnum('job_type').notNull(),
    location: text('location'),
    salaryMin: integer('salary_min'),
    salaryMax: integer('salary_max'),
    currentStage: stageEnum('current_stage').notNull().default('applied'),
    currentCustomStageId: uuid('current_custom_stage_id').references(
      () => customStages.id,
      { onDelete: 'set null' },
    ),
    isFavorite: boolean('is_favorite').notNull().default(false),
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    notes: text('notes'),
    appliedAt: timestamp('applied_at', { withTimezone: true }).notNull(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('apps_user_active_applied_idx')
      .on(t.userId, t.appliedAt.desc())
      .where(sql`${t.deletedAt} IS NULL`),
    index('apps_user_stage_idx')
      .on(t.userId, t.currentStage)
      .where(sql`${t.deletedAt} IS NULL`),
    index('apps_user_jobtype_idx').on(t.userId, t.jobType),
    index('apps_user_deleted_idx')
      .on(t.userId, t.deletedAt)
      .where(sql`${t.deletedAt} IS NOT NULL`),
    index('apps_tags_gin_idx').using('gin', t.tags),
    index('apps_company_trgm_idx').using('gin', sql`${t.company} gin_trgm_ops`),
  ],
)

/* ------------------------ Stage transitions ---------------------------- */
// userId is denormalized so Sankey/analytics aggregate without joining
// applications. from/to are nullable when the endpoint is a custom stage.

export const stageTransitions = pgTable(
  'stage_transitions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    applicationId: uuid('application_id')
      .notNull()
      .references(() => applications.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    fromStage: stageEnum('from_stage'),
    fromCustomStageId: uuid('from_custom_stage_id'),
    toStage: stageEnum('to_stage'),
    toCustomStageId: uuid('to_custom_stage_id'),
    notes: text('notes'),
    transitionedAt: timestamp('transitioned_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('st_user_date_idx').on(t.userId, t.transitionedAt),
    index('st_app_date_idx').on(t.applicationId, t.transitionedAt),
  ],
)

/* ----------------------------- Documents ------------------------------- */

export const documents = pgTable(
  'documents',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    applicationId: uuid('application_id').references(() => applications.id, {
      onDelete: 'cascade',
    }),
    fileName: text('file_name').notNull(),
    fileType: fileTypeEnum('file_type').notNull(),
    mimeType: text('mime_type').notNull(),
    fileSize: integer('file_size').notNull(),
    storagePath: text('storage_path').notNull(),
    uploadedAt: timestamp('uploaded_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('docs_user_idx').on(t.userId),
    index('docs_app_idx').on(t.applicationId),
  ],
)

/* ------------------------------ Learning ------------------------------- */
// Roadmap → Topic (→ Subtopic, one level) → Material, plus Topic Links to
// Applications. Every table carries user_id so Account Deletion cascades and
// every query can scope by owner without a join (docs/specs/learning.md).

export const topicStatusEnum = pgEnum('topic_status', [
  'not_started',
  'learning',
  'done',
  'skipped',
])

export const materialKindEnum = pgEnum('material_kind', [
  'read',
  'video',
  'exercise',
  'note',
])

export const roadmaps = pgTable(
  'roadmaps',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    templateId: text('template_id'),
    templateVersion: integer('template_version'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('roadmaps_user_sort_idx').on(t.userId, t.sortOrder)],
)

export const topics = pgTable(
  'topics',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    roadmapId: uuid('roadmap_id')
      .notNull()
      .references(() => roadmaps.id, { onDelete: 'cascade' }),
    parentTopicId: uuid('parent_topic_id').references(
      (): AnyPgColumn => topics.id,
      { onDelete: 'cascade' },
    ),
    title: text('title').notNull(),
    description: text('description'),
    status: topicStatusEnum('status').notNull().default('not_started'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('topics_roadmap_parent_sort_idx').on(
      t.roadmapId,
      t.parentTopicId,
      t.sortOrder,
    ),
  ],
)

export const materials = pgTable(
  'materials',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => topics.id, { onDelete: 'cascade' }),
    kind: materialKindEnum('kind').notNull(),
    title: text('title').notNull(),
    url: text('url'),
    body: text('body'),
    source: text('source'),
    meta: text('meta'),
    isDone: boolean('is_done').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('materials_topic_sort_idx').on(t.topicId, t.sortOrder),
    check(
      'materials_kind_fields_chk',
      sql`(${t.kind} = 'note' AND ${t.body} IS NOT NULL AND ${t.url} IS NULL) OR (${t.kind} <> 'note' AND ${t.url} IS NOT NULL AND ${t.body} IS NULL)`,
    ),
  ],
)

export const topicLinks = pgTable(
  'topic_links',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => topics.id, { onDelete: 'cascade' }),
    applicationId: uuid('application_id')
      .notNull()
      .references(() => applications.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('topic_links_topic_app_uq').on(t.topicId, t.applicationId),
    index('topic_links_app_idx').on(t.applicationId),
    index('topic_links_topic_idx').on(t.topicId),
  ],
)

/* ----------------------------- Relations ------------------------------- */

export const applicationsRelations = relations(
  applications,
  ({ many, one }) => ({
    transitions: many(stageTransitions),
    documents: many(documents),
    currentCustomStage: one(customStages, {
      fields: [applications.currentCustomStageId],
      references: [customStages.id],
    }),
  }),
)

export const stageTransitionsRelations = relations(
  stageTransitions,
  ({ one }) => ({
    application: one(applications, {
      fields: [stageTransitions.applicationId],
      references: [applications.id],
    }),
  }),
)

export const documentsRelations = relations(documents, ({ one }) => ({
  application: one(applications, {
    fields: [documents.applicationId],
    references: [applications.id],
  }),
}))

export const customStagesRelations = relations(customStages, ({ many }) => ({
  applications: many(applications),
}))
