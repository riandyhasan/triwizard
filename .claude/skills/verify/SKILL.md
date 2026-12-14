---
name: verify
description: Verify Triwizard work before claiming it is done, fixed, passing, or ready to commit/PR — runs the gates and reports evidence.
---

# Verify Triwizard

**Evidence before claims.** A gate counts as passed only if you ran its command **in this session after your last edit** and read the output. "Should pass", "probably fine" and an earlier run are not evidence.

## Gates (run in order; stop at the first red and fix it)

| #   | Gate                 | Command                                                                                                                            | Green when                                                                                                                      |
| --- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 0   | Fresh base           | `git fetch origin && git merge-base --is-ancestor origin/master HEAD`                                                              | exit 0 (branch contains latest `master`); otherwise `git rebase origin/master`, then restart from gate 1                        |
| 0b  | Services             | `bash scripts/db.sh status` (or `up`) + `pnpm db:migrate`                                                                          | Postgres healthy, migrate exits 0                                                                                               |
| 1   | Types                | `pnpm typecheck`                                                                                                                   | exit 0, no output                                                                                                               |
| 2   | Tests                | `pnpm test`                                                                                                                        | exit 0; report the "Tests N passed" line                                                                                        |
| 3   | Auth integration     | `pnpm tsx scripts/verify-auth.ts`                                                                                                  | every check ✓; run when auth, register gate, session or `user`/`account` tables changed (otherwise mark it skipped and say why) |
| 4   | Lint (touched files) | `F=$(git diff --name-only --diff-filter=ACMR HEAD -- '*.ts' '*.tsx'); [ -n "$F" ] && pnpm eslint $F` (include new untracked files) | no **new** errors in touched files (the repo has a pre-existing lint backlog)                                                   |
| 5   | Build                | `pnpm build`                                                                                                                       | exit 0                                                                                                                          |
| 6   | Runtime              | `pnpm dev` in the background → `curl -s localhost:3000/api/health`                                                                 | `{"status":"ok","db":true}`                                                                                                     |
| 7   | UI smoke             | for UI changes: open the affected route in the browser (claude-in-chrome), sign in, exercise the change, read the console          | the change behaves as the spec says and the console has no errors                                                               |

Also check before reporting:

- **Spec in sync:** if behavior changed, `docs/specs/*` and `docs/requirements.md` statuses say so; new terms are in `GLOSSARY.md`. For a planned spec, every requirement this work shipped is flipped from ❌ to ✅/⚠️, and nothing still described as "proposed" is actually built.
- **TDD evidence:** every new behavior has a test, and you saw it fail before it passed (the red line is quoted in your notes). Code with no test that was ever red is not done.
- **Schema:** if `src/db/app-schema.ts` changed, a new migration in `src/db/migrations/` is committed alongside it.

## Report

End with a table: gate, result (✅ / ❌ / ⏭ skipped + reason), and the evidence line (exit code, test count, health JSON). Then one sentence: done, or what's red. Stop the dev server you started (by its process id).

CI (`.github/workflows/ci.yml`) only runs migrate, typecheck and build, so it is a subset of these gates, and a green CI is not verification.
