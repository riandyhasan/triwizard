---
name: develop
description: Build or change a Triwizard feature — server function, schema/migration, route, component, auth or storage. Use before writing app code in this repo.
---

# Develop in Triwizard

Triwizard is a TanStack Start app (React 19, Router/Query/Form/Table) on Drizzle + Postgres 16, with Better Auth or a custom auth strategy.
Commands live in `package.json`; env vars live in `.env.example`.

## Steps

0. **Start from the latest `master`.** Check `git status --short`. If it is not empty, stop and ask: never stash, reset or discard someone's work. Then run `git fetch origin && git switch master && git pull --ff-only && git switch -c feat/<area>-<short-slug>`. If you are resuming an existing feature branch instead, run `git fetch origin && git rebase origin/master` and resolve any conflicts before writing code.
   _Done when_ `git merge-base --is-ancestor origin/master HEAD` exits 0 and the spec you are building (`docs/specs/<area>.md`) exists on this branch. If the spec is missing, stop: it hasn't reached `master` yet.
1. **Orient.** Read `GLOSSARY.md`, the spec for the area in `docs/specs/`, and any ADR in `docs/adr/` that the spec links to. Use glossary terms in code, UI copy, test names and commits. If the change alters behavior a spec describes, the spec edit is part of the change.
   _Done when_ you can name the spec section(s) and requirement IDs (`FR-…`) you're touching.
2. **Slice plan + seams.** Cut the spec into **vertical slices**. A slice is one requirement ID or one rules-table row, built end to end, thin enough to finish in a handful of TDD cycles. Order them so each builds on the last: schema and the first service function → the rest of the services → server fns and query hooks → UI. For each slice, write down the **seam** it is tested at (unit: a pure module's exports; integration: a service function `(userId, input)`) and the test list taken from the spec's rules. Show the plan and seams to the user once and get an OK before the first test. After that, work through it without asking again unless the spec turns out wrong.
   _Done when_ the user has approved the slice list, and it is tracked as tasks.
3. **Environment up.** `bash scripts/db.sh up` (Postgres on **5433**, MinIO on 9000), `.env` from `.env.example`, `pnpm db:migrate`, `pnpm dev` → http://localhost:3000.
   _Done when_ `curl -s localhost:3000/api/health` returns `"db":true`.
4. **TDD loop, one slice at a time** (see the `test` skill for the cycle rules). For each slice: red → green on each test in its list, one test at a time. Then `pnpm typecheck && pnpm test`. Then mark the slice done. Commit each green slice (`feat(<area>): <slice> (FR-…)`) **only if** the user authorized commits for this task; otherwise leave it staged and say so.
   _Done when_ every slice's tests were seen red and then green, and the whole suite is green.
5. **Docs as built.** The docs describe the system as built. When a requirement ships, flip its row in `docs/requirements.md` from ❌ to ✅ (or ⚠️ with a note). Rewrite the spec section from "proposed" to what was actually built: real names, error codes, deviations. Remove the "Status: planned" banner once nothing in the spec is planned. Move anything left unbuilt to **Known gaps**.
   _Done when_ the spec and the requirements table match the code.
6. **Verify.** Run the `verify` skill. Your work is finished only when it reports every gate green.

## House rules

**Ownership.** Every server function uses `.middleware([authMiddleware])` and reads `context.userId`. Every query on an owned table filters `eq(table.userId, userId)`. `userId` always comes from `context`, never from input. A new owned table gets `user_id … references(user.id, {onDelete:'cascade'})` so Account Deletion cascades. If it stores files, add them to `deleteAccount`.

**Server function shape.** `createServerFn({method}).middleware([authMiddleware]).inputValidator(schema).handler(({data, context}) => …)`. Use `getRequest` from `@tanstack/react-start/server` to read the request. Signal domain failures with `throw new Error('SCREAMING_CODE')` (`NOT_FOUND`, `ILLEGAL_TRANSITION`, …), and write multi-row changes in `db.transaction` with `.for('update')` on the row being changed.

**RPC schema rule.** Keep `.inputValidator` schemas **strict (input type == output type)**: `z.coerce`, `.transform` and `.default` diverge the client type to `unknown`. Do string→typed conversion in a separate form schema + mapper (`applicationFormSchema` → `toCreatePayload` in `src/lib/validators.ts`). Zod is **v4** (`z.email()`, `z.uuid()`).

**Pipeline.** `src/lib/pipeline.ts` is the single source of truth for Stages, labels, colours, Terminal Stages and `ALLOWED_TRANSITIONS`. A new Stage means editing both it and the pg `stage` enum, plus a migration.

**Schema.** Edit `src/db/app-schema.ts` → `pnpm db:generate` → review the SQL → `pnpm db:migrate` → commit `src/db/migrations/*`. Migrations must work while the previous container still runs (deploy migrates first). `src/db/auth-schema.ts` is generated by `pnpm auth:generate`; regenerate it rather than editing it.

**SSR.** Put code that touches `window`/`document` (portals, measuring) behind a mounted flag (`useState(false)` + `useEffect`) or `components/charts/client-only.tsx`.

**Search params.** Route search schemas use `.optional()` with a `?? fallback` in the component. `.default()` makes the router 307 on every visit.

**Query keys.** Values derived from `new Date()` that feed a query key must be render-stable (zero the time, `useMemo`). An unstable key makes `useSuspenseQuery` loop and hangs SSR. Keys live in `src/lib/query-keys.ts`; mutations invalidate them.

**Strategies.** Auth goes through `authStrategy` (`src/lib/auth-strategy`). Feature-gate UI on `capabilities`, and keep `/api/auth/$.ts` the only auth entry point (the Register Gate lives there). Storage goes through `storage` (`src/lib/storage`). Code paths must work with both `local` and `s3`.

**Server-only.** `src/lib/config.ts`, `src/lib/storage/*` and `src/db/*` are server-only. Only `VITE_*` env vars reach the client.

**Style.** Prettier (no semicolons, single quotes). `#/*` and `@/*` both resolve to `src/*`. `tsconfig` is strict with `noUnusedLocals`. Keep `if (!row)` guards even though lint calls them always-falsy (no `noUncheckedIndexedAccess`).
