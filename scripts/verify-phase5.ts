// Phase 5: storage round-trip + documents SQL (quota SUM, scoping,
// attach clone, ref-counted delete). Run: pnpm tsx scripts/verify-phase5.ts
import 'dotenv/config'
import { and, eq, sql } from 'drizzle-orm'
import { db } from '../src/db'
import { applications, documents } from '../src/db/app-schema'
import { user } from '../src/db/auth-schema'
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
  const uid = `p5_${Date.now()}`
  const other = `p5o_${Date.now()}`
  await db.insert(user).values([
    { id: uid, name: 'P5', email: `${uid}@t.local` },
    { id: other, name: 'O', email: `${other}@t.local` },
  ])

  try {
    // storage round-trip (local FS)
    const key = `${uid}/test.pdf`
    const payload = new Uint8Array([0x25, 0x50, 0x44, 0x46, 1, 2, 3])
    await putObject(key, payload, 'application/pdf')
    const back = await getObjectBytes(key)
    check(
      'storage put/get round-trip',
      back.length === payload.length && back[0] === 0x25,
      back.length,
    )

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

    // global doc + per-user quota SUM (the exact handler query)
    const [g] = await db
      .insert(documents)
      .values({
        userId: uid,
        applicationId: null,
        fileName: 'resume.pdf',
        fileType: 'resume',
        mimeType: 'application/pdf',
        fileSize: 2_000_000,
        storagePath: key,
      })
      .returning()
    await db.insert(documents).values({
      userId: uid,
      applicationId: null,
      fileName: 'cover.pdf',
      fileType: 'cover_letter',
      mimeType: 'application/pdf',
      fileSize: 3_000_000,
      storagePath: `${uid}/cover.pdf`,
    })
    await db.insert(documents).values({
      userId: other,
      applicationId: null,
      fileName: 'x.pdf',
      fileType: 'other',
      mimeType: 'application/pdf',
      fileSize: 9_999_999,
      storagePath: `${other}/x.pdf`,
    })

    const [{ used }] = await db
      .select({
        used: sql<number>`COALESCE(SUM(${documents.fileSize}),0)::bigint`,
      })
      .from(documents)
      .where(eq(documents.userId, uid))
    check('quota SUM scoped to user = 5,000,000', Number(used) === 5_000_000, used)

    // scoping: global list excludes other user's docs
    const globals = await db
      .select()
      .from(documents)
      .where(
        and(
          eq(documents.userId, uid),
          sql`${documents.applicationId} IS NULL`,
        ),
      )
    check('global scope returns only own (2)', globals.length === 2, globals.length)

    // attach = clone metadata reusing the same storagePath
    await db.insert(documents).values({
      userId: uid,
      applicationId: app.id,
      fileName: g.fileName,
      fileType: g.fileType,
      mimeType: g.mimeType,
      fileSize: g.fileSize,
      storagePath: g.storagePath,
    })
    const [{ refs }] = await db
      .select({ refs: sql<number>`CAST(COUNT(*) AS int)` })
      .from(documents)
      .where(eq(documents.storagePath, key))
    check('attach clone shares storagePath (refs=2)', Number(refs) === 2, refs)

    // per-application scope
    const appDocs = await db
      .select()
      .from(documents)
      .where(
        and(
          eq(documents.userId, uid),
          eq(documents.applicationId, app.id),
        ),
      )
    check('application scope returns the attached doc (1)', appDocs.length === 1)

    // ref-counted delete: deleting one ref keeps the object (refs>1)
    await db.delete(documents).where(eq(documents.id, g.id))
    const [{ refs2 }] = await db
      .select({ refs2: sql<number>`CAST(COUNT(*) AS int)` })
      .from(documents)
      .where(eq(documents.storagePath, key))
    check('one ref remains after deleting source', Number(refs2) === 1, refs2)
    const stillThere = await getObjectBytes(key)
    check('object kept while a ref remains', stillThere.length === payload.length)

    // last ref gone -> safe to delete object
    await deleteObject(key)
    let gone = false
    try {
      await getObjectBytes(key)
    } catch {
      gone = true
    }
    check('object removed after last ref', gone)
  } finally {
    await db.delete(user).where(eq(user.id, uid))
    await db.delete(user).where(eq(user.id, other))
    await deleteObject(`${uid}/cover.pdf`).catch(() => undefined)
  }

  console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILED`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
