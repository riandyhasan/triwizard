// Phase 6: GDPR export completeness + account-deletion cascade
// (DB cascade + storage object removal). Run: pnpm tsx scripts/verify-phase6.ts
import 'dotenv/config'
import { eq, sql } from 'drizzle-orm'
import { db } from '../src/db'
import {
  applications,
  customStages,
  documents,
  stageTransitions,
} from '../src/db/app-schema'
import { account, session, user } from '../src/db/auth-schema'
import {
  deleteObject,
  getObjectBytes,
  putObject,
} from '../src/lib/storage'

let failures = 0
function check(name: string, cond: boolean, got?: unknown) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`)
  if (!cond) {
    failures++
    if (got !== undefined) console.log('   got:', got)
  }
}

async function main() {
  const uid = `p6_${Date.now()}`
  await db
    .insert(user)
    .values({ id: uid, name: 'P6', email: `${uid}@t.local` })
  await db
    .insert(session)
    .values({
      id: `s_${uid}`,
      userId: uid,
      token: `tok_${uid}`,
      expiresAt: new Date(Date.now() + 86400000),
    })
  await db
    .insert(account)
    .values({
      id: `ac_${uid}`,
      userId: uid,
      accountId: uid,
      providerId: 'credential',
    })
  const [app] = await db
    .insert(applications)
    .values({
      userId: uid,
      company: 'C',
      role: 'R',
      jobType: 'full_time',
      appliedAt: new Date(),
    })
    .returning()
  await db.insert(stageTransitions).values({
    applicationId: app.id,
    userId: uid,
    fromStage: 'applied',
    toStage: 'online_assessment',
    transitionedAt: new Date(),
  })
  await db.insert(customStages).values({
    userId: uid,
    name: 'Take-home',
    anchorAfterStage: 'recruiter_screen',
  })
  const key = `${uid}/doc.pdf`
  await putObject(key, new Uint8Array([0x25, 0x50, 0x44, 0x46]), 'application/pdf')
  await db.insert(documents).values({
    userId: uid,
    applicationId: app.id,
    fileName: 'd.pdf',
    fileType: 'resume',
    mimeType: 'application/pdf',
    fileSize: 4,
    storagePath: key,
  })

  // --- GDPR export shape (mirrors exportUserData) ---
  const exp = {
    user: (await db.select().from(user).where(eq(user.id, uid)))[0],
    applications: await db
      .select()
      .from(applications)
      .where(eq(applications.userId, uid)),
    stageTransitions: await db
      .select()
      .from(stageTransitions)
      .where(eq(stageTransitions.userId, uid)),
    documents: await db
      .select()
      .from(documents)
      .where(eq(documents.userId, uid)),
    customStages: await db
      .select()
      .from(customStages)
      .where(eq(customStages.userId, uid)),
  }
  check('export includes user', exp.user?.id === uid)
  check('export includes applications', exp.applications.length === 1)
  check('export includes transitions', exp.stageTransitions.length === 1)
  check('export includes documents', exp.documents.length === 1)
  check('export includes custom stages', exp.customStages.length === 1)

  // --- deletion: storage objects then cascade delete user ---
  for (const d of exp.documents)
    await deleteObject(d.storagePath).catch(() => undefined)
  let fileGone = false
  try {
    await getObjectBytes(key)
  } catch {
    fileGone = true
  }
  check('stored object removed', fileGone)

  await db.delete(user).where(eq(user.id, uid))

  const count = async (q: Promise<Array<unknown>>) => (await q).length
  check(
    'applications cascade-deleted',
    (await count(
      db.select().from(applications).where(eq(applications.userId, uid)),
    )) === 0,
  )
  check(
    'stage_transitions cascade-deleted',
    (await count(
      db
        .select()
        .from(stageTransitions)
        .where(eq(stageTransitions.userId, uid)),
    )) === 0,
  )
  check(
    'documents cascade-deleted',
    (await count(
      db.select().from(documents).where(eq(documents.userId, uid)),
    )) === 0,
  )
  check(
    'custom_stages cascade-deleted',
    (await count(
      db.select().from(customStages).where(eq(customStages.userId, uid)),
    )) === 0,
  )
  check(
    'sessions cascade-deleted',
    (await count(
      db.select().from(session).where(eq(session.userId, uid)),
    )) === 0,
  )
  check(
    'accounts cascade-deleted',
    (await count(
      db.select().from(account).where(eq(account.userId, uid)),
    )) === 0,
  )
  const [{ n }] = await db
    .select({ n: sql<number>`cast(count(*) as int)` })
    .from(user)
    .where(eq(user.id, uid))
  check('user row deleted', Number(n) === 0)

  console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILED`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
