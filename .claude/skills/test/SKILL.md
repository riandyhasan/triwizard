---
name: test
description: Write or run Triwizard tests — unit tests for pure logic, integration tests against Postgres, red-green TDD for a feature or bug fix.
---

# Test Triwizard

Runner: **Vitest** (`vitest.config.ts`, kept separate from the app's Vite plugins). `pnpm test` runs once; `pnpm vitest` watches.

## The loop: red → green → refactor

1. Write one test that states the behavior in glossary terms (`it('refuses Applied → Offer')`).
2. Run it and watch it go **red for the right reason**: the assertion fails, not an import or setup error.
3. Write the least code that turns it **green**.
4. Refactor with the test green. Repeat for the next behavior.

For a bug fix, step 1 reproduces the bug. A fix that never had a red test is unproven.

## Which layer

| Behavior lives in                                                                                           | Test                        | Location                                        |
| ----------------------------------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------- |
| Pure logic: `pipeline.ts`, `validators.ts`, `csv.ts`, `register-guard.ts`, `storage/types.ts#assertSafeKey` | Unit                        | colocated `src/**/<name>.test.ts`               |
| SQL, ownership scoping, transactions, aggregates, cascades                                                  | Integration (real Postgres) | `tests/integration/<area>.test.ts`              |
| Auth strategy end to end                                                                                    | Integration script          | `scripts/verify-auth.ts` (existing, `pnpm tsx`) |
| A page actually working                                                                                     | Browser smoke               | `verify` skill, gate 6                          |

Mock nothing you own. Integration tests hit the real DB because the bugs live in SQL and scoping.

## Integration tests

- Need Postgres: `bash scripts/db.sh up` + `pnpm db:migrate`. `vitest.config.ts` loads `.env`. Check which port your `DATABASE_URL` uses (Docker is 5433).
- A `createServerFn` wrapper can't be called outside a request. Test the logic it runs: when adding or changing a server function, extract its handler body into a plain function `(userId, input) => …` (e.g. under `src/server/services/`), call that from the `.handler`, and test it directly.
- **Isolation:** create a throwaway user per file (`user` row with `` id = `test-${crypto.randomUUID()}` ``) and delete it in `afterAll`. The FK cascade cleans every owned row. Files run serially (`fileParallelism: false`).
- **Always assert scoping:** a second user must get `NOT_FOUND` or empty results for the first user's data (NFR-15).
- Storage: use `STORAGE_DRIVER=local` with `LOCAL_STORAGE_PATH` set to a temp dir, and assert the file exists or is gone after the operation.

## What to cover per area

Take the cases from the spec's rules tables and its **Known gaps**. A gap you fix gets a test that was red before the fix. Example for transitions: an allowed move, an illegal move → `ILLEGAL_TRANSITION`, Terminal has no exits, a Transition row is written with the right `from`/`to`, another user → `NOT_FOUND`, a trashed Application → `NOT_FOUND`.

_Done when_ every new or changed behavior has a test that you watched fail and then pass, and `pnpm test` is green.
