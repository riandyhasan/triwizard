# Triwizard

A personal, single-user job-application tracker: pipeline dashboard with an
interactive Sankey funnel, Kanban board, analytics, and document management.

**Stack:** TanStack Start (React 19, Vite) · TanStack Router/Query/Form/Table ·
Better Auth · Drizzle ORM + PostgreSQL 16 · shadcn/ui + Tailwind v4 ·
d3-sankey · Recharts · dnd-kit · Zod.

## Local development

Requires Node 22+ and Docker. pnpm is provisioned via Corepack.

```bash
corepack enable
pnpm install
bash scripts/db.sh up        # Postgres 16 + MinIO (Docker)
cp .env.example .env         # then set BETTER_AUTH_SECRET=$(openssl rand -base64 32)
pnpm db:migrate              # apply schema
pnpm dev                     # http://localhost:3000
```

- Postgres is published on **5433** (avoids a local Homebrew Postgres on 5432).
- DB lifecycle: `scripts/db.sh {up|down|nuke|status}`.
- With SMTP unset, verification / reset / email-change links print to the
  **server console**. Set `GOOGLE_*` / `GITHUB_*` to enable OAuth buttons,
  `SMTP_*` to send real email.
- File storage defaults to local (`./uploads`); set `STORAGE_DRIVER=s3`
  (+ `S3_*`) for MinIO/S3.

## Scripts

| Command                                         | Purpose                                                   |
| ----------------------------------------------- | --------------------------------------------------------- |
| `pnpm dev` / `pnpm build` / `pnpm start`        | dev server / prod build / run build                       |
| `pnpm typecheck`                                | `tsc --noEmit`                                            |
| `pnpm db:generate` / `db:migrate` / `db:studio` | Drizzle migrations / studio                               |
| `pnpm auth:generate`                            | regenerate `src/db/auth-schema.ts` from `src/lib/auth.ts` |
| `pnpm test`                                     | Vitest (unit + DB integration; see `.claude/skills/test`) |
| `pnpm tsx scripts/verify-auth.ts`               | auth strategy + register-gate integration check (DB up)   |

## Docs, tests & CI

- **Product docs:** [`GLOSSARY.md`](GLOSSARY.md) (domain language),
  [`docs/requirements.md`](docs/requirements.md) (FR/NFR with status) and
  [`docs/specs/`](docs/specs) (behavior per area, with known gaps). They describe the
  code as built and supersede the v1 `.docx`.
- **Dev skills** for Claude Code live in [`.claude/skills/`](.claude/skills):
  `develop`, `test` (red-green, Vitest), `verify` (gates before "done").
- **Tests:** `pnpm test` (Vitest, `vitest.config.ts`) and `scripts/verify-auth.ts`.
- **CI** (`.github/workflows/ci.yml`): Postgres 16 service → migrate →
  typecheck → build. Tests and lint are not CI gates yet.

## Deployment

Multi-stage `Dockerfile` (build on `node:22-slim`, runtime serves the
self-contained Nitro `.output`):

```bash
docker build -t triwizard .
docker run -p 3000:3000 --env-file .env triwizard
```

Health probe: `GET /api/health` → `{"status":"ok","db":true}` (503 if the DB
is unreachable). Run `pnpm db:migrate` against the target database as part of
the deploy pipeline before starting new containers. Suitable for Fly.io /
Railway / any container host; pair with managed Postgres (Neon/Supabase) and
S3-compatible storage (Cloudflare R2) per the requirements doc.

## Project layout

```
src/routes/          file-based routes (_authed/* are session-guarded)
src/server/functions auth-scoped server functions (RPCs)
src/db/              Drizzle schema (app-schema + generated auth-schema) + migrations
src/lib/             auth, validators, pipeline constants, storage, search schemas
src/components/      ui (shadcn), layout, sankey, kanban, charts, documents
scripts/             db.sh + verify-auth.ts
docs/                requirements.md, specs/ (as-built)
```
