// Document upload / list / delete / attach. Scoped to context.userId.
// Multipart upload via a FormData inputValidator (TanStack Start pattern).
import { createServerFn } from '@tanstack/react-start'
import { and, eq, isNull, sql } from 'drizzle-orm'
import { db } from '@/db'
import { applications, documents } from '@/db/app-schema'
import { authMiddleware } from '@/server/middleware/auth'
import {
  attachDocumentSchema,
  getDocumentsSchema,
} from '@/lib/validators'
import {
  deleteObject,
  putObject,
} from '@/lib/storage'

const MAX_FILE = 10 * 1024 * 1024 // 10 MB
export const MAX_USER = 500 * 1024 * 1024 // 500 MB
const ALLOWED_MIME = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

function sniff(bytes: Uint8Array): 'pdf' | 'docx' | null {
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  )
    return 'pdf' // %PDF
  if (
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  )
    return 'docx' // PK\x03\x04 (zip / docx)
  return null
}

export const uploadDocument = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator((data: unknown) => {
    if (!(data instanceof FormData)) throw new Error('Expected FormData')
    const file = data.get('file')
    if (!(file instanceof File)) throw new Error('NO_FILE')
    const fileTypeRaw = String(data.get('fileType') ?? 'other')
    const fileType = (
      ['resume', 'cover_letter', 'other'] as const
    ).includes(fileTypeRaw as never)
      ? (fileTypeRaw as 'resume' | 'cover_letter' | 'other')
      : 'other'
    const applicationId = data.get('applicationId')
    return {
      file,
      fileType,
      applicationId: applicationId ? String(applicationId) : null,
    }
  })
  .handler(async ({ data, context }) => {
    const { userId } = context
    const { file, fileType, applicationId } = data

    if (file.size > MAX_FILE) throw new Error('FILE_TOO_LARGE')
    if (!ALLOWED_MIME.has(file.type)) throw new Error('UNSUPPORTED_TYPE')

    const bytes = new Uint8Array(await file.arrayBuffer())
    const kind = sniff(bytes)
    if (!kind) throw new Error('UNSUPPORTED_TYPE')

    const [{ used }] = await db
      .select({
        used: sql<number>`COALESCE(SUM(${documents.fileSize}), 0)::bigint`,
      })
      .from(documents)
      .where(eq(documents.userId, userId))
    if (Number(used) + file.size > MAX_USER)
      throw new Error('QUOTA_EXCEEDED')

    if (applicationId) {
      const [owned] = await db
        .select({ id: applications.id })
        .from(applications)
        .where(
          and(
            eq(applications.id, applicationId),
            eq(applications.userId, userId),
          ),
        )
      if (!owned) throw new Error('NOT_FOUND')
    }

    const safeName = file.name.replace(/[^\w.\-]+/g, '_').slice(0, 120)
    const key = `${userId}/${crypto.randomUUID()}-${safeName}`
    await putObject(key, bytes, file.type)

    const [row] = await db
      .insert(documents)
      .values({
        userId,
        applicationId: applicationId ?? null,
        fileName: file.name,
        fileType,
        mimeType: file.type,
        fileSize: file.size,
        storagePath: key,
      })
      .returning()
    return row
  })

export const getDocuments = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator(getDocumentsSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    const conds = [eq(documents.userId, userId)]
    if (data.scope === 'global') conds.push(isNull(documents.applicationId))
    if (data.scope === 'application' && data.applicationId)
      conds.push(eq(documents.applicationId, data.applicationId))

    const rows = await db
      .select()
      .from(documents)
      .where(and(...conds))
      .orderBy(sql`${documents.uploadedAt} DESC`)

    const [{ used }] = await db
      .select({
        used: sql<number>`COALESCE(SUM(${documents.fileSize}), 0)::bigint`,
      })
      .from(documents)
      .where(eq(documents.userId, userId))

    return { documents: rows, storageUsed: Number(used), quota: MAX_USER }
  })

export const deleteDocument = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data, context }) => {
    const { userId } = context
    const [doc] = await db
      .select()
      .from(documents)
      .where(
        and(eq(documents.id, data.id), eq(documents.userId, userId)),
      )
    if (!doc) throw new Error('NOT_FOUND')

    // Only remove the stored object if no other row references it.
    const [{ refs }] = await db
      .select({ refs: sql<number>`CAST(COUNT(*) AS int)` })
      .from(documents)
      .where(eq(documents.storagePath, doc.storagePath))
    if (Number(refs) <= 1) {
      await deleteObject(doc.storagePath).catch(() => undefined)
    }
    await db.delete(documents).where(eq(documents.id, doc.id))
    return { id: doc.id }
  })

// "Attach" an existing document to an application = a metadata link that
// reuses the same stored object (no physical copy).
export const attachDocument = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator(attachDocumentSchema)
  .handler(async ({ data, context }) => {
    const { userId } = context
    const [src] = await db
      .select()
      .from(documents)
      .where(
        and(
          eq(documents.id, data.documentId),
          eq(documents.userId, userId),
        ),
      )
    if (!src) throw new Error('NOT_FOUND')
    const [app] = await db
      .select({ id: applications.id })
      .from(applications)
      .where(
        and(
          eq(applications.id, data.applicationId),
          eq(applications.userId, userId),
        ),
      )
    if (!app) throw new Error('NOT_FOUND')

    const [row] = await db
      .insert(documents)
      .values({
        userId,
        applicationId: data.applicationId,
        fileName: src.fileName,
        fileType: src.fileType,
        mimeType: src.mimeType,
        fileSize: src.fileSize,
        storagePath: src.storagePath,
      })
      .returning()
    return row
  })
