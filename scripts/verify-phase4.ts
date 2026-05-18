// Phase 4 analytics-aggregation check on a deterministic dataset.
// Run: pnpm tsx scripts/verify-phase4.ts
import 'dotenv/config'
import { eq, sql } from 'drizzle-orm'
import { db } from '../src/db'
import { applications, stageTransitions } from '../src/db/app-schema'
import { user } from '../src/db/auth-schema'

let failures = 0
function check(name: string, cond: boolean, got?: unknown) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (!cond) {
    failures++
    if (got !== undefined) console.log('   got:', got)
  }
}
const day = 86_400_000
const ago = (d: number) => new Date(Date.now() - d * day)

async function main() {
  const uid = `p4_${Date.now()}`
  await db.insert(user).values({ id: uid, name: 'P4', email: `${uid}@t.local` })
  try {
    const [a] = await db
      .insert(applications)
      .values({
        userId: uid,
        company: 'Acme',
        role: 'E',
        jobType: 'full_time',
        currentStage: 'offer',
        appliedAt: ago(40),
      })
      .returning()
    const seq: Array<[string, string, number]> = [
      ['applied', 'online_assessment', 35],
      ['online_assessment', 'recruiter_screen', 30],
      ['recruiter_screen', 'first_round', 25],
      ['first_round', 'final_interview', 20],
      ['final_interview', 'offer', 10],
    ]
    for (const [f, t, d] of seq)
      await db.insert(stageTransitions).values({
        applicationId: a.id,
        userId: uid,
        fromStage: f as never,
        toStage: t as never,
        transitionedAt: ago(d),
      })
    const [b] = await db
      .insert(applications)
      .values({
        userId: uid,
        company: 'Acme',
        role: 'E',
        jobType: 'full_time',
        currentStage: 'rejected_ghosted',
        appliedAt: ago(40),
      })
      .returning()
    await db.insert(stageTransitions).values({
      applicationId: b.id,
      userId: uid,
      fromStage: 'applied',
      toStage: 'rejected_ghosted',
      transitionedAt: ago(38),
    })
    await db.insert(applications).values({
      userId: uid,
      company: 'Beta',
      role: 'P',
      jobType: 'contract',
      currentStage: 'applied',
      appliedAt: ago(5),
    })

    const scope = sql`a.user_id = ${uid} AND a.deleted_at IS NULL`

    const total = (
      await db.execute<{ total: number }>(
        sql`SELECT CAST(COUNT(*) AS int) AS total FROM applications a WHERE ${scope}`,
      )
    ).rows![0].total
    check('total = 3', total === 3, total)

    const reached = (
      await db.execute<{ stage: string; reached: number }>(sql`
        SELECT st.to_stage AS stage, CAST(COUNT(DISTINCT st.application_id) AS int) AS reached
        FROM stage_transitions st JOIN applications a ON a.id=st.application_id
        WHERE ${scope} AND st.to_stage IS NOT NULL GROUP BY st.to_stage`)
    ).rows!
    const rm = new Map(reached.map((r) => [r.stage, r.reached]))
    check('funnel offer reached = 1', rm.get('offer') === 1, rm.get('offer'))
    check('funnel final_interview = 1', rm.get('final_interview') === 1)
    check('funnel rejected_ghosted = 1', rm.get('rejected_ghosted') === 1)

    const top = (
      await db.execute<{ company: string; count: number }>(sql`
        SELECT a.company, CAST(COUNT(*) AS int) AS count FROM applications a
        WHERE ${scope} GROUP BY a.company ORDER BY count DESC`)
    ).rows!
    check('top companies: Acme=2 first', top[0].company === 'Acme' && top[0].count === 2, top)

    const rr = (
      await db.execute<{ jobType: string; total: number; responded: number }>(sql`
        SELECT a.job_type AS "jobType", CAST(COUNT(*) AS int) AS total,
          CAST(COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM stage_transitions s
            WHERE s.application_id=a.id AND s.from_stage='applied')) AS int) AS responded
        FROM applications a WHERE ${scope} GROUP BY a.job_type`)
    ).rows!
    const ft = rr.find((r) => r.jobType === 'full_time')!
    const ct = rr.find((r) => r.jobType === 'contract')!
    check('full_time responded 2/2', ft.total === 2 && ft.responded === 2, ft)
    check('contract responded 0/1', ct.total === 1 && ct.responded === 0, ct)

    const avg = (
      await db.execute<{ stage: string; avg_days: number }>(sql`
        WITH t AS (
          SELECT st.application_id, st.to_stage AS stage, st.transitioned_at,
            lead(st.transitioned_at) OVER (PARTITION BY st.application_id ORDER BY st.transitioned_at) AS next_at
          FROM stage_transitions st JOIN applications a ON a.id=st.application_id WHERE ${scope}
        )
        SELECT stage, AVG(EXTRACT(EPOCH FROM (next_at-transitioned_at))/86400.0) AS avg_days
        FROM t WHERE next_at IS NOT NULL AND stage IS NOT NULL GROUP BY stage`)
    ).rows!
    const am = new Map(avg.map((r) => [r.stage, Number(r.avg_days)]))
    check('avg final_interview ≈ 10d', Math.abs((am.get('final_interview') ?? 0) - 10) < 0.2, am.get('final_interview'))
    check('avg online_assessment ≈ 5d', Math.abs((am.get('online_assessment') ?? 0) - 5) < 0.2, am.get('online_assessment'))

    const heat = (
      await db.execute<{ s: number }>(sql`
        SELECT CAST(COALESCE(SUM(cnt),0) AS int) AS s FROM (
          SELECT CAST(COUNT(*) AS int) AS cnt FROM (
            SELECT a.applied_at::date d FROM applications a WHERE ${scope}
              AND a.applied_at >= now()-interval '365 days'
            UNION ALL
            SELECT st.transitioned_at::date FROM stage_transitions st
              JOIN applications a ON a.id=st.application_id
              WHERE ${scope} AND st.transitioned_at >= now()-interval '365 days'
          ) x GROUP BY d) y`)
    ).rows![0].s
    check('heatmap total events = 9 (3 applied + 6 transitions)', heat === 9, heat)
  } finally {
    await db.delete(user).where(eq(user.id, uid))
  }
  console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILED`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
