// Integration test for the custom auth strategy + registration gate.
// Run: pnpm tsx scripts/verify-auth.ts   (needs a live DB; bash scripts/db.sh up)
//
// Loads .env first (side-effect import runs before the modules below evaluate,
// so @/lib/config and @/db see DATABASE_URL etc.).
import 'dotenv/config'
import { eq } from 'drizzle-orm'
import { hashPassword, verifyPassword } from 'better-auth/crypto'
import { db } from '@/db'
import { account, session, user } from '@/db/auth-schema'
import { customAuthStrategy } from '@/lib/auth-strategy/custom'
import { registerGate } from '@/lib/config'
import {
  RegisterGateError,
  assertRegisterAllowed,
} from '@/lib/register-guard'

let passed = 0
function ok(label: string, cond: boolean) {
  if (!cond) throw new Error(`FAIL: ${label}`)
  passed += 1
  console.log(`  ✓ ${label}`)
}

const COOKIE = 'jat.session' // dev (NODE_ENV !== production)
const EMAIL = `verify-auth+${Date.now()}@example.com`
const PASSWORD = 'sup3rSecret!'

function req(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new Request(`http://localhost${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

function cookieToken(res: Response): string {
  const sc = res.headers.get('set-cookie') ?? ''
  const m = new RegExp(`${COOKIE}=([^;]*)`).exec(sc)
  if (!m) throw new Error(`no ${COOKIE} cookie in Set-Cookie: "${sc}"`)
  return m[1]
}

async function main() {
  console.log('Custom auth strategy:')

  // A. Register
  const signUp = await customAuthStrategy.handler(
    req('/api/auth/sign-up/email', {
      name: 'Verify Auth',
      email: EMAIL,
      password: PASSWORD,
    }),
  )
  ok('sign-up returns 200', signUp.status === 200)
  const token = cookieToken(signUp)
  ok('sign-up sets a session cookie', token.length > 20)

  const [u] = await db.select().from(user).where(eq(user.email, EMAIL))
  ok('user row created', !!u)
  ok('user emailVerified = true (no verification in custom mode)', u.emailVerified === true)
  const [acct] = await db
    .select()
    .from(account)
    .where(eq(account.userId, u.id))
  ok("account row created with providerId 'credential'", acct?.providerId === 'credential')
  ok('account stores a password hash', !!acct.password && acct.password.includes(':'))
  const [sess] = await db
    .select()
    .from(session)
    .where(eq(session.token, token))
  ok('session row created', !!sess)
  ok('session expires in the future', sess.expiresAt.getTime() > Date.now())

  // B. getSession round-trip via cookie header
  const resolved = await customAuthStrategy.getSession(
    new Headers({ cookie: `${COOKIE}=${token}` }),
  )
  ok('getSession resolves the cookie', resolved?.user.email === EMAIL)
  ok(
    'getSession returns null for unknown token',
    (await customAuthStrategy.getSession(
      new Headers({ cookie: `${COOKIE}=nope` }),
    )) === null,
  )

  // C. Sign-in (correct + wrong password)
  const goodIn = await customAuthStrategy.handler(
    req('/api/auth/sign-in/email', { email: EMAIL, password: PASSWORD }),
  )
  ok('sign-in with correct password = 200', goodIn.status === 200)
  const badIn = await customAuthStrategy.handler(
    req('/api/auth/sign-in/email', { email: EMAIL, password: 'wrong' }),
  )
  ok('sign-in with wrong password = 401', badIn.status === 401)

  // D. Cross-strategy hash compatibility (Better Auth's own scrypt)
  const baHash = await hashPassword(PASSWORD)
  ok(
    'better-auth hash verifies for correct password',
    await verifyPassword({ hash: baHash, password: PASSWORD }),
  )
  ok(
    'better-auth hash rejects wrong password',
    !(await verifyPassword({ hash: baHash, password: 'x' })),
  )

  // E. Sign-out deletes the session row
  const signOut = await customAuthStrategy.handler(
    req('/api/auth/sign-out', {}, { cookie: `${COOKIE}=${token}` }),
  )
  ok('sign-out = 200', signOut.status === 200)
  ok(
    'sign-out clears the cookie',
    (signOut.headers.get('set-cookie') ?? '').includes('Max-Age=0'),
  )
  const after = await db
    .select()
    .from(session)
    .where(eq(session.token, token))
  ok('session row deleted after sign-out', after.length === 0)

  console.log('\nRegistration gate:')
  const HN = registerGate.headerName
  const HV = registerGate.headerValue
  ok('gate is enabled with a configured token', registerGate.enabled && HV !== '')

  // Distinct XFF IPs so the in-memory limiter buckets don't bleed across cases.
  let threw = false
  try {
    assertRegisterAllowed(
      req('/x', {}, { 'x-forwarded-for': '10.0.0.1' }),
    )
  } catch (e) {
    threw = e instanceof RegisterGateError && e.response.status === 403
  }
  ok('missing header → 403', threw)

  let okHeader = true
  try {
    assertRegisterAllowed(
      req('/x', {}, { [HN]: HV, 'x-forwarded-for': '10.0.0.2' }),
    )
  } catch {
    okHeader = false
  }
  ok('correct header → allowed', okHeader)

  let limited = false
  for (let i = 0; i < registerGate.rateLimit.max + 2; i++) {
    try {
      assertRegisterAllowed(
        req('/x', {}, { [HN]: HV, 'x-forwarded-for': '10.0.0.3' }),
      )
    } catch (e) {
      if (e instanceof RegisterGateError && e.response.status === 429) {
        limited = true
        ok(
          '429 carries Retry-After',
          !!e.response.headers.get('retry-after'),
        )
        break
      }
    }
  }
  ok('exceeding the limit → 429', limited)

  // Cleanup (cascade deletes account + sessions).
  await db.delete(user).where(eq(user.email, EMAIL))
  const [gone] = await db.select().from(user).where(eq(user.email, EMAIL))
  ok('test user cleaned up', !gone)

  console.log(`\n${passed} checks passed.`)
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
