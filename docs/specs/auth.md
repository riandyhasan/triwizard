# Spec — Authentication & access

Requirements: FR-AUTH-1…9, NFR-5, NFR-15.
Code: `src/lib/auth-strategy/*`, `src/lib/auth.ts`, `src/lib/auth-client.ts`,
`src/routes/api/auth/$.ts`, `src/lib/register-guard.ts`, `src/lib/config.ts`,
`src/server/middleware/auth.ts`, `src/routes/_authed.tsx`.

## Auth Strategy seam

`AUTH_STRATEGY` (`better-auth` default | `custom`) picks one implementation of
`AuthStrategy` (`types.ts`):

| Member                | Purpose                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `getSession(headers)` | Resolve the User from the cookie. Used by `authMiddleware`, `getSession` server fn and the document download route |
| `handler(request)`    | Serves every request under `/api/auth/*`                                                                           |
| `capabilities`        | `{ changePassword, changeEmail, oauth }`, which the UI uses to hide unsupported actions                            |

|                               | Better Auth                                 | Custom                                                                                                            |
| ----------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Endpoints                     | full Better Auth surface                    | `POST /sign-up/email`, `/sign-in/email`, `/sign-out`, `/change-password`; `GET /get-session`; anything else → 404 |
| Email verification            | required on sign-up                         | none                                                                                                              |
| Password reset / change email | yes (email links)                           | no                                                                                                                |
| OAuth                         | Google/GitHub when `*_CLIENT_ID/SECRET` set | no                                                                                                                |
| Cookie                        | Better Auth signed cookie                   | `jat.session` (`__Secure-jat.session` in prod), HttpOnly, SameSite=Lax                                            |
| Session length                | Better Auth defaults                        | 7 days, 30 with remember-me                                                                                       |
| Built-in rate limit           | 100/60 s; sign-in & sign-up 5/60 s          | none beyond the Register Gate                                                                                     |

**Cross-compatibility rule:** both strategies use the same `user` / `account`
/ `session` tables, `providerId = 'credential'`, and the `better-auth/crypto`
scrypt hash. An account created under one works under the other. Switching
strategy invalidates existing cookies, so users must sign in again.

`src/db/auth-schema.ts` is **generated** (`pnpm auth:generate`). Never hand-edit it.

## Register Gate

All auth traffic enters through `src/routes/api/auth/$.ts`, which is the only
chokepoint. For a `POST` whose path contains `/sign-up`, it calls
`assertRegisterAllowed(request)`, which reads headers only so the body stream
is left intact:

1. If gate enabled and `REGISTER_GATE_HEADER_VALUE` is empty → **403** for
   everyone (fail closed).
2. Count the attempt against a fixed-window in-memory per-IP limiter
   (`REGISTER_RATELIMIT_WINDOW` s, `REGISTER_RATELIMIT_MAX`; default 5/60 s).
   Bad-token attempts count too. Over the limit → **429** with `Retry-After`.
3. Header `REGISTER_GATE_HEADER_NAME` (default `x-register-token`) ≠ value → **403**.

Client IP: left-most `X-Forwarded-For`, else `X-Real-IP`, else one shared
bucket. This assumes a trusted reverse proxy. The register form asks the user
for the Invite Token and sends it as the header. The header _name_ reaches the
client via `getAuthProviders()`; the _value_ never does.
`src/lib/config.ts` is server-only.

## Authorization

- `authMiddleware` (`createMiddleware({type:'function'})`) resolves the
  session and injects `context.userId`. With no session it throws `UNAUTHORIZED`.
- **Invariant:** `userId` comes only from `context`, never from client input,
  and every query on an owned table filters by it.
- `/_authed` route `beforeLoad` redirects to `/login?redirect=…` when signed out.

## Known gaps

- The in-memory limiter is per process. It resets on restart and is not
  shared across replicas.
- Custom strategy has no account lockout and no password reset. A forgotten
  password needs DB intervention.
