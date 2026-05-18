// Authenticated document download/preview. Verifies session + ownership,
// then streams (local) or 302-redirects to a presigned URL (s3).
import { createFileRoute } from '@tanstack/react-router'
import { and, eq } from 'drizzle-orm'
import { authStrategy } from '@/lib/auth-strategy'
import { db } from '@/db'
import { documents } from '@/db/app-schema'
import { storage } from '@/lib/storage'

async function handler({ request }: { request: Request }) {
  const session = await authStrategy.getSession(request.headers)
  if (!session?.user) return new Response('Unauthorized', { status: 401 })

  const url = new URL(request.url)
  const id = url.pathname.split('/').pop() ?? ''

  let doc
  try {
    ;[doc] = await db
      .select()
      .from(documents)
      .where(
        and(eq(documents.id, id), eq(documents.userId, session.user.id)),
      )
  } catch {
    return new Response('Not found', { status: 404 })
  }
  if (!doc) return new Response('Not found', { status: 404 })

  if (storage.supportsSignedUrl) {
    const signed = await storage.getSignedUrl(doc.storagePath, 3600)
    if (signed) return Response.redirect(signed, 302)
  }

  const bytes = await storage.getObjectBytes(doc.storagePath)
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': doc.mimeType,
      'Content-Disposition': `inline; filename="${encodeURIComponent(
        doc.fileName,
      )}"`,
      'Cache-Control': 'private, max-age=0, must-revalidate',
    },
  })
}

export const Route = createFileRoute('/api/documents/$documentId')({
  server: { handlers: { GET: handler } },
})
