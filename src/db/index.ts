// Drizzle client over a singleton node-postgres Pool. The pool is guarded on
// globalThis so Nitro's per-invocation module behavior doesn't exhaust
// connections in dev.
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDb = globalThis as unknown as { __pgPool?: Pool }

const pool =
  globalForDb.__pgPool ??
  new Pool({ connectionString: process.env.DATABASE_URL })

if (process.env.NODE_ENV !== 'production') globalForDb.__pgPool = pool

export const db = drizzle({ client: pool, schema })
export type DB = typeof db
export { schema }
