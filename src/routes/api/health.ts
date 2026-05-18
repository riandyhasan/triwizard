// Liveness/readiness probe for container orchestration.
import { createFileRoute } from '@tanstack/react-router'
import { sql } from 'drizzle-orm'
import { db } from '@/db'

async function handler() {
  try {
    await db.execute(sql`SELECT 1`)
    return Response.json({ status: 'ok', db: true })
  } catch {
    return Response.json(
      { status: 'degraded', db: false },
      { status: 503 },
    )
  }
}

export const Route = createFileRoute('/api/health')({
  server: { handlers: { GET: handler } },
})
