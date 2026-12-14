---
name: test
description: Write or run Triwizard tests — unit tests for pure logic, integration tests against Postgres, red-green TDD for a feature or bug fix.
---

# Test Triwizard

Runner: **Vitest** (`vitest.config.ts`, kept separate from the app's Vite plugins). `pnpm test` runs once; `pnpm vitest` watches.

## The loop: red → green → refactor

1. Write **one** test that states the behavior in glossary terms (`it('refuses Applied → Offer')`). Write it at the seam agreed in the slice plan (`develop` step 2).
2. Run **only that test** (`pnpm vitest run <file> -t '<name>'`) and watch it go **red for the right reason**: the assertion fails, not an import, type or setup error. Quote the failing line in your progress note. That line is the evidence the test can fail.
3. Write the least code that turns it **green**. Don't build for tests you haven't written yet.
4. Re-run the file, then `pnpm test`. Refactor only while everything is green, as its own step, without changing behavior. Then pick the next test from the list.

For a bug fix, step 1 reproduces the bug. A fix that never had a red test is unproven.

### Loop rules

- **Vertical, not horizontal.** Never write a batch of tests and then the code. The test list from the spec is a to-do list, not a file to write up front. Each test is a tracer bullet: let what the last cycle taught you shape the next one.
- **Expected values come from the spec**, written as literals or worked examples. Never recompute them the way the code does (that's a tautology and can't fail). Example: Roadmap Progress with 4 Topics, 1 Done and 1 Skipped is `33%`, written as a literal.
- **Test through the public seam.** Don't check a result by querying the DB directly when the service already returns or reads it. Use direct DB reads only for side effects no interface exposes, such as cascades.
- **Green means the whole suite**, not just the new test.
- **No test, no code.** If you notice behavior you want while writing code, add it to the test list and write its test first.

## Test list from a spec

Before a slice, turn its spec rules into test names. One rules-table row usually gives a happy path, each error code, and a scoping check. Example for `topic_links`:
`links a Topic to an Application` · `link is idempotent` · `another User's Topic → NOT_FOUND` · `another User's Application → NOT_FOUND` · `trashed Application hidden from Needed for, returns on Restore` · `deleting the Topic removes its links, keeps the Application`.

## Which layer

| Behavior lives in                                                                                           | Test                        | Location                                        |
| ----------------------------------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------- |
| Pure logic: `pipeline.ts`, `validators.ts`, `csv.ts`, `register-guard.ts`, `storage/types.ts#assertSafeKey` | Unit                        | colocated `src/**/<name>.test.ts`               |
| SQL, ownership scoping, transactions, aggregates, cascades                                                  | Integration (real Postgres) | `tests/integration/<area>.test.ts`              |
| Auth strategy end to end                                                                                    | Integration script          | `scripts/verify-auth.ts` (existing, `pnpm tsx`) |
| A page actually working                                                                                     | Browser smoke               | `verify` skill, gate 6                          |

Mock nothing you own. Integration tests hit the real DB because the bugs live in SQL and scoping.

## Integration tests

- **First integration test in the repo?** Create `tests/integration/helpers.ts` with `createTestUser()` (insert a `user` row with `` id = `test-${crypto.randomUUID()}` ``, return its id) and `deleteTestUser(id)`. Every integration file uses them. Write the harness as part of the first slice, not as a separate task.
- Need Postgres: `bash scripts/db.sh up` + `pnpm db:migrate`. `vitest.config.ts` loads `.env`. Check which port your `DATABASE_URL` uses (Docker is 5433).
- A `createServerFn` wrapper can't be called outside a request. Test the logic it runs: when adding or changing a server function, extract its handler body into a plain function `(userId, input) => …` (e.g. under `src/server/services/`), call that from the `.handler`, and test it directly.
- **Isolation:** create a throwaway user per file (`user` row with `` id = `test-${crypto.randomUUID()}` ``) and delete it in `afterAll`. The FK cascade cleans every owned row. Files run serially (`fileParallelism: false`).
- **Always assert scoping:** a second user must get `NOT_FOUND` or empty results for the first user's data (NFR-15).
- Storage: use `STORAGE_DRIVER=local` with `LOCAL_STORAGE_PATH` set to a temp dir, and assert the file exists or is gone after the operation.

## What to cover per area

Take the cases from the spec's rules tables and its **Known gaps**. A gap you fix gets a test that was red before the fix. Example for transitions: an allowed move, an illegal move → `ILLEGAL_TRANSITION`, Terminal has no exits, a Transition row is written with the right `from`/`to`, another user → `NOT_FOUND`, a trashed Application → `NOT_FOUND`.

_Done when_ every new or changed behavior has a test that you watched fail and then pass, and `pnpm test` is green.
