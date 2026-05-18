// Phase 3 board-query check: stageEnteredAt (max transition else
// appliedAt), userId scoping, search + tag filters.
// Run: pnpm tsx scripts/verify-phase3.ts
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
const day = 86_400_000

function boardSql(uid: string, search: string | null, tag: string | null) {
  const like = search ? `%${search}%` : null
  return db.execute<{
    id: string
    company: string
    currentStage: string
    appliedAt: string
    stageEnteredAt: string
  }>(sql`
    SELECT a.id, a.company, a.current_stage AS "currentStage",
      a.applied_at AS "appliedAt",
      GREATEST(a.applied_at, COALESCE(
        (SELECT MAX(st.transitioned_at) FROM stage_transitions st
          WHERE st.application_id = a.id), a.applied_at)) AS "stageEnteredAt"
    FROM applications a
    WHERE a.user_id = ${uid} AND a.deleted_at IS NULL
      AND (${like}::text IS NULL
           OR a.company ILIKE ${like} OR a.role ILIKE ${like})
      AND (${tag}::text IS NULL OR ${tag} = ANY(a.tags))
    ORDER BY a.applied_at DESC
  `)
}

async function main() {
  const uid = `p3_${Date.now()}`
  const other = `p3o_${Date.now()}`
  await db.insert(user).values([
    { id: uid, name: 'P3', email: `${uid}@t.local` },
    { id: other, name: 'O', email: `${other}@t.local` },
  ])

  try {
    const [a] = await db
      .insert(applications)
      .values({
        userId: uid,
        company: 'Alpha',
        role: 'Eng',
        jobType: 'full_time',
        appliedAt: new Date(Date.now() - 30 * day),
      })
      .returning()
    const [b] = await db
      .insert(applications)
      .values({
        userId: uid,
        company: 'Beta',
        role: 'Eng',
        jobType: 'full_time',
        currentStage: 'online_assessment',
        appliedAt: new Date(Date.now() - 30 * day),
      })
      .returning()
    await db.insert(stageTransitions).values({
      applicationId: b.id,
      userId: uid,
      fromStage: 'applied',
      toStage: 'online_assessment',
      transitionedAt: new Date(Date.now() - 5 * day),
    })
    await db.insert(applications).values({
      userId: uid,
      company: 'Zztech',
      role: 'PM',
      jobType: 'contract',
      tags: ['dream'],
      appliedAt: new Date(Date.now() - 10 * day),
    })
    await db.insert(applications).values({
      userId: other,
      company: 'Hidden',
      role: 'X',
      jobType: 'full_time',
      appliedAt: new Date(),
    })

    const all = (await boardSql(uid, null, null)).rows ?? []
    check('returns 3 active for user', all.length === 3, all.length)

    const aRow = all.find((r) => r.id === a.id)!
    const bRow = all.find((r) => r.id === b.id)!
    const aDays =
      (Date.now() - new Date(aRow.stageEnteredAt).getTime()) / day
    const bDays =
      (Date.now() - new Date(bRow.stageEnteredAt).getTime()) / day
    check('no-transition card: stageEnteredAt ≈ appliedAt (~30d)', aDays > 29 && aDays < 31, aDays)
    check('moved card: stageEnteredAt ≈ last transition (~5d)', bDays > 4 && bDays < 6, bDays)

    const searched = (await boardSql(uid, 'Zzt', null)).rows ?? []
    check('search filter matches 1', searched.length === 1 && searched[0].company === 'Zztech')

    const tagged = (await boardSql(uid, null, 'dream')).rows ?? []
    check('tag filter matches 1', tagged.length === 1)

    const otherRows = (await boardSql(other, null, null)).rows ?? []
    check('scoping: other user sees only own', otherRows.length === 1 && otherRows[0].company === 'Hidden')
  } finally {
    await db.delete(user).where(eq(user.id, uid))
    await db.delete(user).where(eq(user.id, other))
  }

  console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILED`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
