// Phase 1 data-layer integration check. Exercises the exact Drizzle
// operations the application server functions perform, against the real
// Postgres 16, asserting CRUD + soft-delete/restore + scoping + the
// transition transaction. Run: pnpm tsx scripts/verify-phase1.ts
import 'dotenv/config'
import { and, eq, isNotNull, isNull } from 'drizzle-orm'
import { db } from '../src/db'
import {
  applications,
  stageTransitions,
} from '../src/db/app-schema'
import { user } from '../src/db/auth-schema'
import { ALLOWED_TRANSITIONS } from '../src/lib/pipeline'

let failures = 0
function check(name: string, cond: boolean) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (!cond) failures++
}

async function main() {
  const uid = `verify_${Date.now()}`
  const otherUid = `verify_other_${Date.now()}`
  await db
    .insert(user)
    .values([
      { id: uid, name: 'Verify', email: `${uid}@t.local` },
      { id: otherUid, name: 'Other', email: `${otherUid}@t.local` },
    ])

  try {
    // create
    const [app] = await db
      .insert(applications)
      .values({
        userId: uid,
        company: 'Acme',
        role: 'Engineer',
        jobType: 'full_time',
        appliedAt: new Date(),
        tags: ['dream'],
      })
      .returning()
    check('create returns row with uuid id', !!app && !!app.id)
    check('default stage = applied', app.currentStage === 'applied')
    check('tags array persisted', app.tags[0] === 'dream')

    // scoped read (owner sees it, other user does not)
    const ownerRows = await db
      .select()
      .from(applications)
      .where(
        and(
          eq(applications.userId, uid),
          isNull(applications.deletedAt),
        ),
      )
    check('owner scoped read returns 1', ownerRows.length === 1)
    const otherRows = await db
      .select()
      .from(applications)
      .where(eq(applications.userId, otherUid))
    check('cross-user scoped read returns 0', otherRows.length === 0)

    // transition transaction (insert transition + update currentStage)
    await db.transaction(async (tx) => {
      const [cur] = await tx
        .select()
        .from(applications)
        .where(eq(applications.id, app.id))
        .for('update')
      await tx.insert(stageTransitions).values({
        applicationId: cur.id,
        userId: uid,
        fromStage: cur.currentStage,
        toStage: 'online_assessment',
        transitionedAt: new Date(),
      })
      await tx
        .update(applications)
        .set({ currentStage: 'online_assessment' })
        .where(eq(applications.id, cur.id))
    })
    const [moved] = await db
      .select()
      .from(applications)
      .where(eq(applications.id, app.id))
    check('currentStage updated', moved.currentStage === 'online_assessment')
    const trans = await db
      .select()
      .from(stageTransitions)
      .where(eq(stageTransitions.applicationId, app.id))
    check('transition row logged', trans.length === 1)
    check(
      'transition has denormalized userId',
      trans[0].userId === uid,
    )

    // adjacency map
    check(
      'applied -> online_assessment allowed',
      ALLOWED_TRANSITIONS.applied.includes('online_assessment'),
    )
    check(
      'applied -> offer NOT allowed',
      !ALLOWED_TRANSITIONS.applied.includes('offer'),
    )

    // soft delete + trash/active views
    await db
      .update(applications)
      .set({ deletedAt: new Date() })
      .where(eq(applications.id, app.id))
    const active = await db
      .select()
      .from(applications)
      .where(
        and(eq(applications.userId, uid), isNull(applications.deletedAt)),
      )
    check('soft-deleted excluded from active view', active.length === 0)
    const trash = await db
      .select()
      .from(applications)
      .where(
        and(
          eq(applications.userId, uid),
          isNotNull(applications.deletedAt),
        ),
      )
    check('soft-deleted appears in trash view', trash.length === 1)

    // restore
    await db
      .update(applications)
      .set({ deletedAt: null })
      .where(eq(applications.id, app.id))
    const restored = await db
      .select()
      .from(applications)
      .where(
        and(eq(applications.userId, uid), isNull(applications.deletedAt)),
      )
    check('restore returns it to active view', restored.length === 1)
  } finally {
    await db.delete(user).where(eq(user.id, uid))
    await db.delete(user).where(eq(user.id, otherUid))
  }

  console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILED`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
