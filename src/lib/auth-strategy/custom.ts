// Self-created login strategy (minimal: email/password register + login +
// logout + session). Reuses the existing user/account/session tables via
// Drizzle (no schema change, no `pnpm auth:generate`). Password hashing uses
// Better Auth's own scrypt (better-auth/crypto) and providerId 'credential',
// so accounts are cross-compatible: a user created under one strategy can
// sign in under the other.
import { randomBytes } from 'node:crypto'
import { and, eq, gt, ne } from 'drizzle-orm'
import { hashPassword, verifyPassword } from 'better-auth/crypto'
import { z } from 'zod'
import { db } from '@/db'
import { account, session, user } from '@/db/auth-schema'
import type { AuthStrategy, StrategyUser } from './types'

const isProd = process.env.NODE_ENV === 'production'
const COOKIE = isProd ? '__Secure-jat.session' : 'jat.session'
const DAY = 60 * 60 * 24

const newId = () => randomBytes(16).toString('hex')
const newToken = () => randomBytes(32).toString('base64url')

function cookieHeader(value: string, maxAgeSec: number): string {
  const parts = [
    `${COOKIE}=${value}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ]
  if (isProd) parts.push('Secure')
  return parts.join('; ')
}

function readToken(headers: Headers): string | null {
  const raw = headers.get('cookie')
  if (!raw) return null
  for (const part of raw.split(';')) {
    const i = part.indexOf('=')
    if (i === -1) continue
    if (part.slice(0, i).trim() === COOKIE) return part.slice(i + 1).trim()
  }
  return null
}

function json(status: number, body: unknown, setCookie?: string) {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
  }
  if (setCookie) headers['set-cookie'] = setCookie
  return new Response(JSON.stringify(body), { status, headers })
}

async function createSession(
  userId: string,
  request: Request,
  rememberMe: boolean,
): Promise<string> {
  const token = newToken()
  const maxAge = (rememberMe ? 30 : 7) * DAY
  const now = new Date()
  await db.insert(session).values({
    id: newId(),
    token,
    userId,
    expiresAt: new Date(now.getTime() + maxAge * 1000),
    ipAddress:
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      request.headers.get('x-real-ip') ??
      null,
    userAgent: request.headers.get('user-agent') ?? null,
    updatedAt: now,
  })
  return cookieHeader(token, maxAge)
}

async function resolveSession(
  headers: Headers,
): Promise<{ user: StrategyUser; token: string } | null> {
  const token = readToken(headers)
  if (!token) return null
  const rows = await db
    .select({ u: user })
    .from(session)
    .innerJoin(user, eq(session.userId, user.id))
    .where(and(eq(session.token, token), gt(session.expiresAt, new Date())))
    .limit(1)
  const u = rows[0]?.u
  if (!u) return null
  return {
    token,
    user: {
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image ?? null,
      emailVerified: u.emailVerified,
    },
  }
}

const signUpBody = z.object({
  name: z.string().min(1).max(120),
  email: z.email(),
  password: z.string().min(8).max(128),
})
const signInBody = z.object({
  email: z.email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
})
const changePwBody = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
  revokeOtherSessions: z.boolean().optional(),
})

function parseJson(request: Request): Promise<unknown> {
  return request.json().catch(() => null)
}

async function credentialAccount(userId: string) {
  const rows = await db
    .select()
    .from(account)
    .where(
      and(eq(account.userId, userId), eq(account.providerId, 'credential')),
    )
    .limit(1)
  return rows[0] ?? null
}

async function handleSignUp(request: Request): Promise<Response> {
  const parsed = signUpBody.safeParse(await parseJson(request))
  if (!parsed.success) {
    return json(400, {
      message: parsed.error.issues[0]?.message ?? 'Invalid input',
    })
  }
  const { name, email, password } = parsed.data
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1)
  if (existing[0]) {
    return json(422, { message: 'A user with this email already exists' })
  }
  const uid = newId()
  const now = new Date()
  await db.insert(user).values({ id: uid, name, email, emailVerified: true })
  await db.insert(account).values({
    id: newId(),
    accountId: uid,
    providerId: 'credential',
    userId: uid,
    password: await hashPassword(password),
    updatedAt: now,
  })
  const cookie = await createSession(uid, request, true)
  return json(200, { user: { id: uid, name, email } }, cookie)
}

async function handleSignIn(request: Request): Promise<Response> {
  const parsed = signInBody.safeParse(await parseJson(request))
  if (!parsed.success) return json(400, { message: 'Invalid input' })
  const { email, password, rememberMe } = parsed.data
  const fail = () => json(401, { message: 'Invalid email or password' })

  const u = (
    await db.select().from(user).where(eq(user.email, email)).limit(1)
  )[0]
  if (!u) return fail()
  const acct = await credentialAccount(u.id)
  if (!acct || !acct.password) return fail()
  if (!(await verifyPassword({ hash: acct.password, password }))) {
    return fail()
  }

  const cookie = await createSession(u.id, request, rememberMe ?? false)
  return json(200, { user: { id: u.id, name: u.name, email: u.email } }, cookie)
}

async function handleSignOut(request: Request): Promise<Response> {
  const token = readToken(request.headers)
  if (token) await db.delete(session).where(eq(session.token, token))
  return json(200, { success: true }, cookieHeader('', 0))
}

async function handleChangePassword(request: Request): Promise<Response> {
  const current = await resolveSession(request.headers)
  if (!current) return json(401, { message: 'Not authenticated' })
  const parsed = changePwBody.safeParse(await parseJson(request))
  if (!parsed.success) return json(400, { message: 'Invalid input' })
  const { currentPassword, newPassword, revokeOtherSessions } = parsed.data

  const acct = await credentialAccount(current.user.id)
  if (
    !acct ||
    !acct.password ||
    !(await verifyPassword({ hash: acct.password, password: currentPassword }))
  ) {
    return json(400, { message: 'Current password is incorrect' })
  }
  await db
    .update(account)
    .set({ password: await hashPassword(newPassword), updatedAt: new Date() })
    .where(eq(account.id, acct.id))
  if (revokeOtherSessions) {
    await db
      .delete(session)
      .where(
        and(
          eq(session.userId, current.user.id),
          ne(session.token, current.token),
        ),
      )
  }
  return json(200, { success: true })
}

export const customAuthStrategy: AuthStrategy = {
  async getSession(headers) {
    const resolved = await resolveSession(headers)
    return resolved ? { user: resolved.user } : null
  },
  async handler(request) {
    const route = new URL(request.url).pathname.replace(/^\/api\/auth/, '')
    const m = request.method
    if (m === 'POST' && route === '/sign-up/email') {
      return handleSignUp(request)
    }
    if (m === 'POST' && route === '/sign-in/email') {
      return handleSignIn(request)
    }
    if (m === 'POST' && route === '/sign-out') {
      return handleSignOut(request)
    }
    if (m === 'POST' && route === '/change-password') {
      return handleChangePassword(request)
    }
    if (m === 'GET' && route === '/get-session') {
      const resolved = await resolveSession(request.headers)
      return json(200, resolved ? { user: resolved.user } : null)
    }
    return json(404, { message: 'Not found' })
  },
  capabilities: { changePassword: true, changeEmail: false, oauth: false },
}
