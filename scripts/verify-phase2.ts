// Phase 2 aggregation check: seeds a deterministic funnel and asserts the
// exact Sankey grouping + summary-card SQL the server functions run.
// Run: pnpm tsx scripts/verify-phase2.ts
import 'dotenv/config'
import { eq, sql } from 'drizzle-orm'
import { db } from '../src/db'
import { applications, stageTransitions } from '../src/db/app-schema'
import { user } from '../src/db/auth-schema'

let failures = 0
function check(name: string, cond: boolean, extra?: unknown) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (!cond) {
    failures++
    if (extra !== undefined) console.log('   got:', extra)
  }
}

const day = 86400_000

async function seedApp(
  uid: string,
  current: string,
  appliedDaysAgo: number,
  path: Array<[string, string]>,
) {
  const [a] = await db
    .insert(applications)
    .values({
      userId: uid,
      company: 'C',
      role: 'R',
      jobType: 'full_time',
      currentStage: current as never,
      appliedAt: new Date(Date.now() - appliedDaysAgo * day),
    })
    .returning()
  for (const [from, to] of path) {
    await db.insert(stageTransitions).values({
      applicationId: a.id,
      userId: uid,
      fromStage: from as never,
      toStage: to as never,
      transitionedAt: new Date(),
    })
  }
  return a.id
}

async function main() {
  const uid = `p2_${Date.now()}`
  await db
    .insert(user)
    .values({ id: uid, name: 'P2', email: `${uid}@t.local` })

  try {
    await seedApp(uid, 'online_assessment', 3, [
      ['applied', 'online_assessment'],
    ])
    await seedApp(uid, 'recruiter_screen', 5, [
      ['applied', 'online_assessment'],
      ['online_assessment', 'recruiter_screen'],
    ])
    await seedApp(uid, 'rejected_ghosted', 2, [
      ['applied', 'rejected_ghosted'],
    ])
    await seedApp(uid, 'offer', 10, [
      ['applied', 'online_assessment'],
      ['online_assessment', 'recruiter_screen'],
      ['recruiter_screen', 'first_round'],
      ['first_round', 'final_interview'],
      ['final_interview', 'offer'],
    ])

    // Sankey grouping (same SQL as getSankeyData)
    const grouped = await db.execute<{
      from_stage: string
      to_stage: string
      value: number
    }>(sql`
      SELECT from_stage, to_stage, CAST(COUNT(*) AS int) AS value
      FROM stage_transitions
      WHERE user_id = ${uid}
        AND from_stage IS NOT NULL AND to_stage IS NOT NULL
      GROUP BY from_stage, to_stage
    `)
    const g = new Map(
      (grouped.rows ?? []).map((r) => [
        `${r.from_stage}->${r.to_stage}`,
        Number(r.value),
      ]),
    )
    check('applied→online_assessment = 3', g.get('applied->online_assessment') === 3, g.get('applied->online_assessment'))
    check('applied→rejected_ghosted = 1', g.get('applied->rejected_ghosted') === 1)
    check('online_assessment→recruiter_screen = 2', g.get('online_assessment->recruiter_screen') === 2)
    check('final_interview→offer = 1', g.get('final_interview->offer') === 1)
    check('distinct link rows = 6', g.size === 6, g.size)

    // Summary window metrics (same SQL as windowMetrics, no filters)
    const res = await db.execute<{
      total: number
      active: number
      offers: number
      rejected: number
      avg_days_to_offer: number | null
    }>(sql`
      WITH scoped AS (
        SELECT * FROM applications
        WHERE user_id = ${uid} AND deleted_at IS NULL
      ),
      offer_times AS (
        SELECT s.id,
          EXTRACT(EPOCH FROM (MIN(st.transitioned_at) - s.applied_at))/86400.0 AS days
        FROM scoped s
        JOIN stage_transitions st
          ON st.application_id = s.id AND st.to_stage = 'offer'
        GROUP BY s.id, s.applied_at
      )
      SELECT
        CAST((SELECT COUNT(*) FROM scoped) AS int) AS total,
        CAST((SELECT COUNT(*) FROM scoped
          WHERE current_stage NOT IN ('offer','rejected_ghosted','cancelled_by_me')) AS int) AS active,
        CAST((SELECT COUNT(*) FROM scoped WHERE current_stage='offer') AS int) AS offers,
        CAST((SELECT COUNT(*) FROM scoped WHERE current_stage='rejected_ghosted') AS int) AS rejected,
        (SELECT AVG(days) FROM offer_times) AS avg_days_to_offer
    `)
    const m = res.rows![0]
    check('total = 4', Number(m.total) === 4, m.total)
    check('active = 2', Number(m.active) === 2, m.active)
    check('offers = 1', Number(m.offers) === 1, m.offers)
    check('rejected = 1', Number(m.rejected) === 1, m.rejected)
    const avg = Number(m.avg_days_to_offer)
    check('avg days-to-offer ≈ 10', avg > 9.9 && avg < 10.1, avg)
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
