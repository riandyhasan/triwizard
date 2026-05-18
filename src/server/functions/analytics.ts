// Dashboard aggregates: Sankey flow data + summary cards with
// prior-period deltas. All scoped to context.userId. Raw parameterized
// SQL keeps the date/jobType-conditional aggregates clear and fast
// (denormalized stage_transitions.user_id avoids joining applications).
import { createServerFn } from '@tanstack/react-start'
import { sql } from 'drizzle-orm'
import { db } from '@/db'
import { authMiddleware } from '@/server/middleware/auth'
import {
  analyticsBundleSchema,
  analyticsParamsSchema,
} from '@/lib/validators'
import { STAGES, TERMINAL_STAGES, type Stage } from '@/lib/pipeline'

export const getSankeyData = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(analyticsParamsSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    const { from, to, jobType } = data

    const grouped = await db.execute<{
      from_stage: Stage
      to_stage: Stage
      value: number
    }>(sql`
      SELECT from_stage, to_stage, CAST(COUNT(*) AS int) AS value
      FROM stage_transitions
      WHERE user_id = ${userId}
        AND from_stage IS NOT NULL
        AND to_stage IS NOT NULL
        AND (${from}::timestamptz IS NULL OR transitioned_at >= ${from})
        AND (${to}::timestamptz IS NULL OR transitioned_at <= ${to})
        AND (${jobType}::text IS NULL OR application_id IN (
          SELECT id FROM applications
          WHERE user_id = ${userId} AND job_type = ${jobType}::job_type
        ))
      GROUP BY from_stage, to_stage
    `)

    const totalRes = await db.execute<{ total: number }>(sql`
      SELECT CAST(COUNT(*) AS int) AS total
      FROM applications
      WHERE user_id = ${userId} AND deleted_at IS NULL
        AND (${from}::timestamptz IS NULL OR applied_at >= ${from})
        AND (${to}::timestamptz IS NULL OR applied_at <= ${to})
        AND (${jobType}::text IS NULL OR job_type = ${jobType}::job_type)
    `)

    const rows = grouped.rows ?? []
    // Stable canonical ordering; keep only nodes referenced by a link.
    const referenced = new Set<Stage>()
    for (const r of rows) {
      referenced.add(r.from_stage)
      referenced.add(r.to_stage)
    }
    const orderedStages = STAGES.filter((s) => referenced.has(s))
    const indexOf = new Map(orderedStages.map((s, i) => [s, i]))

    const nodes = orderedStages.map((s) => ({ stage: s }))
    const links = rows
      .filter(
        (r) =>
          indexOf.has(r.from_stage) &&
          indexOf.has(r.to_stage) &&
          r.from_stage !== r.to_stage &&
          r.value > 0,
      )
      .map((r) => ({
        source: indexOf.get(r.from_stage)!,
        target: indexOf.get(r.to_stage)!,
        value: r.value,
        toStage: r.to_stage,
      }))

    return {
      nodes,
      links,
      total: totalRes.rows?.[0]?.total ?? 0,
    }
  })

async function windowMetrics(
  userId: string,
  from: Date | null,
  to: Date | null,
  jobType: string | null,
) {
  const terminal = TERMINAL_STAGES as ReadonlyArray<string>
  const res = await db.execute<{
    total: number
    active: number
    offers: number
    rejected: number
    avg_days_to_offer: number | null
  }>(sql`
    WITH scoped AS (
      SELECT * FROM applications
      WHERE user_id = ${userId} AND deleted_at IS NULL
        AND (${from}::timestamptz IS NULL OR applied_at >= ${from})
        AND (${to}::timestamptz IS NULL OR applied_at <= ${to})
        AND (${jobType}::text IS NULL OR job_type = ${jobType}::job_type)
    ),
    offer_times AS (
      SELECT s.id,
        EXTRACT(EPOCH FROM (MIN(st.transitioned_at) - s.applied_at)) / 86400.0
          AS days
      FROM scoped s
      JOIN stage_transitions st
        ON st.application_id = s.id AND st.to_stage = 'offer'
      GROUP BY s.id, s.applied_at
    )
    SELECT
      CAST((SELECT COUNT(*) FROM scoped) AS int) AS total,
      CAST((SELECT COUNT(*) FROM scoped
        WHERE current_stage NOT IN (${sql.join(
          terminal.map((t) => sql`${t}`),
          sql`, `,
        )})) AS int) AS active,
      CAST((SELECT COUNT(*) FROM scoped
        WHERE current_stage = 'offer') AS int) AS offers,
      CAST((SELECT COUNT(*) FROM scoped
        WHERE current_stage = 'rejected_ghosted') AS int) AS rejected,
      (SELECT AVG(days) FROM offer_times) AS avg_days_to_offer
  `)
  const r = res.rows?.[0]
  return {
    total: r?.total ?? 0,
    active: r?.active ?? 0,
    offers: r?.offers ?? 0,
    rejected: r?.rejected ?? 0,
    avgDaysToOffer: r?.avg_days_to_offer ?? null,
  }
}

export const getSummaryCards = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(analyticsParamsSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    const { from, to, jobType } = data
    const current = await windowMetrics(userId, from, to, jobType)

    // Prior window of equal length immediately before `from`. Only when a
    // bounded range is selected (all-time has no prior period).
    let prior: Awaited<ReturnType<typeof windowMetrics>> | null = null
    if (from) {
      const end = to ?? new Date()
      const lenMs = end.getTime() - from.getTime()
      const priorFrom = new Date(from.getTime() - lenMs)
      const priorTo = new Date(from.getTime())
      prior = await windowMetrics(userId, priorFrom, priorTo, jobType)
    }

    const pct = (cur: number, prev: number | undefined) => {
      if (prev == null || prev === 0) return null
      return Math.round(((cur - prev) / prev) * 1000) / 10
    }

    const rejectionRate =
      current.total > 0
        ? Math.round((current.rejected / current.total) * 1000) / 10
        : 0

    return {
      cards: [
        {
          key: 'total',
          label: 'Total Applications',
          value: current.total,
          deltaPct: pct(current.total, prior?.total),
        },
        {
          key: 'active',
          label: 'Active in Pipeline',
          value: current.active,
          deltaPct: pct(current.active, prior?.active),
        },
        {
          key: 'offers',
          label: 'Offers',
          value: current.offers,
          deltaPct: pct(current.offers, prior?.offers),
        },
        {
          key: 'avgTimeToOffer',
          label: 'Avg Time-to-Offer',
          value:
            current.avgDaysToOffer == null
              ? null
              : Math.round(current.avgDaysToOffer * 10) / 10,
          unit: 'days',
          deltaPct: pct(
            current.avgDaysToOffer ?? 0,
            prior?.avgDaysToOffer ?? undefined,
          ),
          // Lower time-to-offer is better → invert arrow meaning client-side.
          lowerIsBetter: true,
        },
      ],
      rejectionRate,
    }
  })

export const getAnalytics = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(analyticsBundleSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    const { from, to, jobType, granularity } = data
    const gran = granularity === 'monthly' ? 'month' : 'week'

    // Reusable application-scope predicate (cohort filter).
    const scope = sql`a.user_id = ${userId}
      AND a.deleted_at IS NULL
      AND (${from}::timestamptz IS NULL OR a.applied_at >= ${from})
      AND (${to}::timestamptz IS NULL OR a.applied_at <= ${to})
      AND (${jobType}::text IS NULL OR a.job_type = ${jobType}::job_type)`

    const [
      totalRes,
      reachedRes,
      overTime,
      avgStage,
      respByType,
      offerTrend,
      topCompanies,
      heatmap,
    ] = await Promise.all([
      db.execute<{ total: number }>(sql`
        SELECT CAST(COUNT(*) AS int) AS total
        FROM applications a WHERE ${scope}`),
      db.execute<{ stage: Stage; reached: number }>(sql`
        SELECT st.to_stage AS stage,
          CAST(COUNT(DISTINCT st.application_id) AS int) AS reached
        FROM stage_transitions st
        JOIN applications a ON a.id = st.application_id
        WHERE ${scope} AND st.to_stage IS NOT NULL
        GROUP BY st.to_stage`),
      db.execute<{ bucket: string; count: number }>(sql`
        SELECT to_char(date_trunc(${gran}, a.applied_at), 'YYYY-MM-DD') AS bucket,
          CAST(COUNT(*) AS int) AS count
        FROM applications a WHERE ${scope}
        GROUP BY 1 ORDER BY 1`),
      db.execute<{ stage: Stage; avg_days: number }>(sql`
        WITH t AS (
          SELECT st.application_id, st.to_stage AS stage, st.transitioned_at,
            lead(st.transitioned_at) OVER (
              PARTITION BY st.application_id ORDER BY st.transitioned_at
            ) AS next_at
          FROM stage_transitions st
          JOIN applications a ON a.id = st.application_id
          WHERE ${scope}
        )
        SELECT stage,
          AVG(EXTRACT(EPOCH FROM (next_at - transitioned_at))/86400.0) AS avg_days
        FROM t WHERE next_at IS NOT NULL AND stage IS NOT NULL
        GROUP BY stage`),
      db.execute<{ jobType: string; total: number; responded: number }>(sql`
        SELECT a.job_type AS "jobType",
          CAST(COUNT(*) AS int) AS total,
          CAST(COUNT(*) FILTER (WHERE EXISTS (
            SELECT 1 FROM stage_transitions s
            WHERE s.application_id = a.id AND s.from_stage = 'applied'
          )) AS int) AS responded
        FROM applications a WHERE ${scope}
        GROUP BY a.job_type`),
      db.execute<{ bucket: string; total: number; offers: number }>(sql`
        SELECT to_char(date_trunc(${gran}, a.applied_at), 'YYYY-MM-DD') AS bucket,
          CAST(COUNT(*) AS int) AS total,
          CAST(COUNT(*) FILTER (WHERE a.current_stage = 'offer' OR EXISTS (
            SELECT 1 FROM stage_transitions s
            WHERE s.application_id = a.id AND s.to_stage = 'offer'
          )) AS int) AS offers
        FROM applications a WHERE ${scope}
        GROUP BY 1 ORDER BY 1`),
      db.execute<{ company: string; count: number }>(sql`
        SELECT a.company, CAST(COUNT(*) AS int) AS count
        FROM applications a WHERE ${scope}
        GROUP BY a.company ORDER BY count DESC LIMIT 10`),
      db.execute<{ date: string; count: number }>(sql`
        SELECT to_char(d, 'YYYY-MM-DD') AS date, CAST(COUNT(*) AS int) AS count
        FROM (
          SELECT a.applied_at::date AS d
          FROM applications a WHERE ${scope}
            AND a.applied_at >= now() - interval '365 days'
          UNION ALL
          SELECT st.transitioned_at::date
          FROM stage_transitions st
          JOIN applications a ON a.id = st.application_id
          WHERE ${scope} AND st.transitioned_at >= now() - interval '365 days'
        ) x GROUP BY d ORDER BY d`),
    ])

    const total = totalRes.rows?.[0]?.total ?? 0
    const reachedMap = new Map(
      (reachedRes.rows ?? []).map((r) => [r.stage, r.reached]),
    )
    const funnel = STAGES.map((stage) => ({
      stage,
      count: stage === 'applied' ? total : (reachedMap.get(stage) ?? 0),
    }))

    return {
      total,
      funnel,
      overTime: overTime.rows ?? [],
      avgTimePerStage: (avgStage.rows ?? []).map((r) => ({
        stage: r.stage,
        avgDays: Math.round(Number(r.avg_days) * 10) / 10,
      })),
      responseRateByType: respByType.rows ?? [],
      offerRateTrend: offerTrend.rows ?? [],
      topCompanies: topCompanies.rows ?? [],
      heatmap: heatmap.rows ?? [],
    }
  })
