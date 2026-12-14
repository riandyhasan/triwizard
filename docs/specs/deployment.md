# Spec — Configuration, CI & deployment

Code: `.env.example`, `Dockerfile`, `docker-compose.yml`,
`docker-compose.prod.yml`, `.github/workflows/{ci,deploy}.yml`,
`scripts/db.sh`, `src/routes/api/health.ts`.

## Environment

See `.env.example` for the full annotated list. Groups: `DATABASE_URL`;
`AUTH_STRATEGY`; `BETTER_AUTH_SECRET/URL` + `VITE_BETTER_AUTH_URL`;
`REGISTER_GATE_*`; `GOOGLE_*`/`GITHUB_*`; `SMTP_*`/`EMAIL_FROM` (unset → links
print to server console); `STORAGE_DRIVER`, `LOCAL_STORAGE_PATH`, `S3_*`.
Only `VITE_*` variables reach the client bundle.

## Local

`scripts/db.sh up` starts Postgres 16 on **5433** (jat/jat/jat) and MinIO on
9000/9001 via plain `docker run`. `docker-compose.yml` is the compose equivalent.

## Image

Multi-stage `node:22-slim`. The `build` stage installs and builds. The
`runtime` stage contains only `.output`, runs as `node`, declares a `VOLUME`
for `/app/triwizard/uploads`, and has a `HEALTHCHECK` on `/api/health`.

`GET /api/health` → `200 {"status":"ok","db":true}`, or `503 {"status":"degraded","db":false}`.

## CI — `ci.yml` (push to master, PRs)

Postgres 16 service → `pnpm install --frozen-lockfile` → `db:migrate` →
`typecheck` → `build`. **No tests, no lint.**

## Deploy — `deploy.yml` (manual `workflow_dispatch`, input `ref`)

1. `verify` job: install + typecheck.
2. `deploy` job: `git archive` → scp to `/opt/triwizard` → over SSH: unpack,
   write `.env` from secret `PROD_ENV`, `compose build`, **`compose run --rm
migrate`** (built from the Dockerfile `build` stage, since the runtime image
   has no drizzle-kit), `compose up -d app`, prune, `curl /api/health`.

Prod compose uses `network_mode: host` and a host-installed Postgres on 5432,
`STORAGE_DRIVER=local`, and a named `uploads` volume. Secrets: `VM_HOST`,
`VM_USER`, `VM_PASSWORD`, `PROD_ENV`.

Migrations: `pnpm db:generate` after schema edits; commit `src/db/migrations/*`.
Deploy applies them before the new container starts. Migrations must be
backward-compatible with the still-running old container for that window.

## Known gaps

- Deploy authenticates by SSH password, not by key.
- The deploy health check runs after `sleep 5`, and a failure doesn't roll back.
- No backups or monitoring (NFR-13/14).
