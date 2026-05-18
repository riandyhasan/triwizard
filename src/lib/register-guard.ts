// Reusable registration gate: a configurable special-header check + an
// in-memory IP rate limit. SERVER-ONLY. Called from the single auth catch-all
// chokepoint (src/routes/api/auth/$.ts) so it covers BOTH auth strategies.
//
// SECURITY NOTE: REGISTER_GATE_HEADER_VALUE is a low-sensitivity, rotatable
// invite token, NOT a password or server secret. With the chosen deployment
// the registrant types it on the form, so it is visible in browser devtools.
// Rotate it periodically, keep the rate limit on (it caps brute-forcing the
// token), and never reuse this value for anything else.
import { registerGate } from '@/lib/config'

export class RegisterGateError extends Error {
  readonly response: Response
  constructor(response: Response, message: string) {
    super(message)
    this.name = 'RegisterGateError'
    this.response = response
  }
}

// Single VM behind a trusted reverse proxy: prefer the left-most XFF entry
// (original client), then X-Real-IP, else a shared bucket so the limiter
// still applies rather than failing open per-request.
function clientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) {
    const first = xff.split(',')[0]?.trim()
    if (first) return first
  }
  const real = request.headers.get('x-real-ip')
  if (real?.trim()) return real.trim()
  return 'unknown'
}

type Bucket = { count: number; windowStartMs: number }
const buckets = new Map<string, Bucket>()
let opsSinceSweep = 0
const SWEEP_EVERY = 500

function sweep(nowMs: number, windowMs: number) {
  for (const [k, b] of buckets) {
    if (nowMs - b.windowStartMs >= windowMs) buckets.delete(k)
  }
}

// Fixed-window limiter. Returns null when allowed, else seconds-to-retry.
function checkRateLimit(ip: string): number | null {
  const windowMs = registerGate.rateLimit.windowSec * 1000
  const now = Date.now()
  if (++opsSinceSweep >= SWEEP_EVERY) {
    opsSinceSweep = 0
    sweep(now, windowMs)
  }
  let b = buckets.get(ip)
  if (!b || now - b.windowStartMs >= windowMs) {
    b = { count: 0, windowStartMs: now }
    buckets.set(ip, b)
  }
  b.count += 1
  if (b.count > registerGate.rateLimit.max) {
    const retryMs = b.windowStartMs + windowMs - now
    return Math.max(1, Math.ceil(retryMs / 1000))
  }
  return null
}

function deny(status: number, body: string, headers?: HeadersInit): never {
  throw new RegisterGateError(
    new Response(body, {
      status,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', ...headers },
    }),
    body,
  )
}

let warnedMisconfig = false

// Throws RegisterGateError (carrying the exact Response to return) when the
// request must be blocked. Only inspects headers + URL — never reads the body,
// so the request stream stays intact for the downstream auth handler.
export function assertRegisterAllowed(request: Request): void {
  if (!registerGate.enabled) return

  // Fail closed: enabled but no expected value => reject everything.
  if (registerGate.headerValue === '') {
    if (!warnedMisconfig) {
      warnedMisconfig = true
      console.warn(
        '[register-guard] REGISTER_GATE_ENABLED=true but ' +
          'REGISTER_GATE_HEADER_VALUE is empty — rejecting all registrations.',
      )
    }
    deny(403, 'Registration is disabled')
  }

  // Count every attempt (incl. bad-token) so token-probing also trips 429.
  const retryAfter = checkRateLimit(clientIp(request))

  const supplied = request.headers.get(registerGate.headerName)
  if (supplied !== registerGate.headerValue) deny(403, 'Forbidden')

  if (retryAfter !== null) {
    deny(429, 'Too Many Requests', { 'Retry-After': String(retryAfter) })
  }
}
