// Typed runtime config. SERVER-ONLY — never import from a client component:
// `registerGate.headerValue` is a secret-ish invite token that must not enter
// the client bundle (nothing here is VITE_-prefixed, so Vite excludes it).
// Mirrors the "narrowed literal from env" pattern in lib/storage.ts.
import { z } from 'zod' // zod v4

// AUTH_STRATEGY selects the auth backend. Default 'better-auth' preserves the
// existing behavior; the VM sets AUTH_STRATEGY=custom for self-hosted login.
export const AUTH_STRATEGY: 'better-auth' | 'custom' =
  process.env.AUTH_STRATEGY === 'custom' ? 'custom' : 'better-auth'

const boolFromEnv = (def: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v == null || v === '' ? def : v !== 'false'))

const intFromEnv = (def: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v == null || v === '' ? def : Number(v)))
    .pipe(z.number().int().positive())

const gate = z
  .object({
    REGISTER_GATE_ENABLED: boolFromEnv(true),
    REGISTER_GATE_HEADER_NAME: z
      .string()
      .optional()
      .transform((v) =>
        (v && v.trim() ? v.trim() : 'x-register-token').toLowerCase(),
      ),
    REGISTER_GATE_HEADER_VALUE: z
      .string()
      .optional()
      .transform((v) => v ?? ''),
    REGISTER_RATELIMIT_WINDOW: intFromEnv(60),
    REGISTER_RATELIMIT_MAX: intFromEnv(5),
  })
  .parse({
    REGISTER_GATE_ENABLED: process.env.REGISTER_GATE_ENABLED,
    REGISTER_GATE_HEADER_NAME: process.env.REGISTER_GATE_HEADER_NAME,
    REGISTER_GATE_HEADER_VALUE: process.env.REGISTER_GATE_HEADER_VALUE,
    REGISTER_RATELIMIT_WINDOW: process.env.REGISTER_RATELIMIT_WINDOW,
    REGISTER_RATELIMIT_MAX: process.env.REGISTER_RATELIMIT_MAX,
  })

// Registration gate config. `headerName` is non-sensitive (the client must
// know it to send the invite token); `headerValue` is server-only.
export const registerGate = {
  enabled: gate.REGISTER_GATE_ENABLED,
  headerName: gate.REGISTER_GATE_HEADER_NAME,
  headerValue: gate.REGISTER_GATE_HEADER_VALUE,
  rateLimit: {
    windowSec: gate.REGISTER_RATELIMIT_WINDOW,
    max: gate.REGISTER_RATELIMIT_MAX,
  },
} as const

export type RegisterGateConfig = typeof registerGate
