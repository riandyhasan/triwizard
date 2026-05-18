// Kanban board data: all active applications for the user with the
// timestamp they entered their current stage (max transition, else
// appliedAt) so the UI can show a days-in-stage urgency badge.
import { createServerFn } from '@tanstack/react-start'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { authMiddleware } from '@/server/middleware/auth'
import type { Stage } from '@/lib/pipeline'

const boardParamsSchema = z.object({
  search: z.string().max(200).nullable(),
  tag: z.string().max(40).nullable(),
})

export type BoardCard = {
  id: string
  company: string
  role: string
  url: string | null
  jobType: 'full_time' | 'part_time' | 'contract' | 'internship'
  location: string | null
  salaryMin: number | null
  salaryMax: number | null
  currentStage: Stage
  isFavorite: boolean
  tags: Array<string>
  notes: string | null
  appliedAt: string
  stageEnteredAt: string
}

export const getBoard = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(boardParamsSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    const { search, tag } = data
    const like = search ? `%${search}%` : null

    const res = await db.execute<BoardCard>(sql`
      SELECT
        a.id,
        a.company,
        a.role,
        a.url,
        a.job_type        AS "jobType",
        a.location,
        a.salary_min      AS "salaryMin",
        a.salary_max      AS "salaryMax",
        a.current_stage   AS "currentStage",
        a.is_favorite     AS "isFavorite",
        a.tags,
        a.notes,
        a.applied_at      AS "appliedAt",
        GREATEST(
          a.applied_at,
          COALESCE(
            (SELECT MAX(st.transitioned_at)
               FROM stage_transitions st
              WHERE st.application_id = a.id),
            a.applied_at
          )
        )                 AS "stageEnteredAt"
      FROM applications a
      WHERE a.user_id = ${userId}
        AND a.deleted_at IS NULL
        AND (${like}::text IS NULL
             OR a.company ILIKE ${like} OR a.role ILIKE ${like})
        AND (${tag}::text IS NULL OR ${tag} = ANY(a.tags))
      ORDER BY a.applied_at DESC
    `)

    return res.rows ?? []
  })
