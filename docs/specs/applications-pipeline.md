# Spec — Applications & pipeline

Requirements: FR-APP-1…11.
Code: `src/lib/pipeline.ts` (single source of truth for Stages),
`src/server/functions/applications.ts`, `src/server/functions/custom-stages.ts`,
`src/lib/validators.ts`, `src/db/app-schema.ts`,
`src/routes/_authed/applications/*`, `src/components/applications/*`.

## Data

`applications`: `company`, `role` (1–200), `url` (≤2000), `job_type`,
`location`, `salary_min/max` (non-negative int, max ≥ min), `current_stage`
(default `applied`), `current_custom_stage_id`, `is_favorite`, `tags text[]`
(≤20 × 1–40 chars), `notes` (≤10k), `applied_at`, `deleted_at`, timestamps.
Indexes: active-by-applied_at, stage, job type, trash, GIN on tags, trigram on company.

`stage_transitions`: `application_id`, denormalized `user_id`,
`from_stage | from_custom_stage_id`, `to_stage | to_custom_stage_id`, `notes`,
`transitioned_at`. Created only by `transitionStage` and `bulkUpdateStage`;
never edited.

`custom_stages`: `name` (1–60), `anchor_after_stage`, `sort_order`,
`is_terminal`. Kept out of the pg enum, so adding one needs no migration.

## Stages and Allowed Transitions

```
applied            → online_assessment, recruiter_screen, rejected_ghosted
online_assessment  → recruiter_screen, rejected_ghosted
recruiter_screen   → first_round, rejected_ghosted, cancelled_by_me
first_round        → final_interview, rejected_ghosted, cancelled_by_me
final_interview    → offer, rejected_ghosted, cancelled_by_me
offer | rejected_ghosted | cancelled_by_me → (terminal, none)
```

Adding or renaming a Stage means changing `STAGES` / `STAGE_LABEL` /
`STAGE_COLOR` / `ALLOWED_TRANSITIONS` **and** the pg enum, plus a migration.

## Operations (server functions, all behind `authMiddleware`)

| Fn                              | Behavior                                                                                                                                                                      | Errors                            |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `getApplications`               | `view` active/trash; filters stage, jobType, tag, favoritesOnly, search (ILIKE company/role); sort appliedAt/company/role/currentStage/updatedAt; page size ≤100 (default 25) | —                                 |
| `getApplicationOptions`         | id/company/role of Active rows, ≤500, for pickers                                                                                                                             | —                                 |
| `getApplication`                | Row + Transitions (asc) + Documents + Custom Stage. **Also returns trashed rows**                                                                                             | `NOT_FOUND`                       |
| `createApplication`             | Insert; stage = applied, **no Transition row**                                                                                                                                | —                                 |
| `updateApplication`             | Partial patch of non-trashed row                                                                                                                                              | `NOT_FOUND`                       |
| `deleteApplication`             | Set `deleted_at` (Trash)                                                                                                                                                      | `NOT_FOUND`                       |
| `restoreApplication`            | Clear `deleted_at` if deleted < 30 days ago                                                                                                                                   | `NOT_RESTORABLE`                  |
| `toggleFavorite`, `setTags`     | Set field (also on trashed rows)                                                                                                                                              | silent no-op if not owned         |
| `transitionStage`               | `SELECT … FOR UPDATE`, validate, insert Transition, update current stage, all in one transaction                                                                              | `NOT_FOUND`, `ILLEGAL_TRANSITION` |
| `bulkUpdateStage`               | ≤200 ids; for each owned non-trashed row insert Transition + set stage                                                                                                        | — (returns `{updated}`)           |
| `list/create/deleteCustomStage` | CRUD scoped to User                                                                                                                                                           | —                                 |

### `transitionStage` rules

- Exactly one of `toStage` / `toCustomStageId`.
- From a canonical Stage to a canonical Stage: target must be in
  `ALLOWED_TRANSITIONS[current]` **or equal to current**.
- From a Custom Stage: any canonical Stage is allowed.
- Into a Custom Stage: no ownership/anchor check. `current_stage` is kept and
  `current_custom_stage_id` is set.
- `transitionedAt` may be supplied to back-date.

## UI

- `/applications`: TanStack Table list with URL-synced search params, bulk
  stage change, Trash view, row actions (edit, move stage, favorite, delete/restore).
- `/applications/$applicationId`: detail, Transition timeline, Documents.
- Application form: string-typed `applicationFormSchema` → `toCreatePayload`
  → strict `createApplicationSchema` (see develop skill, "RPC schema rule").

## Known gaps

1. **Bulk move ignores Allowed Transitions.** It can move Offer → Applied.
2. **Same-Stage Transition is accepted** by `transitionStage`, creating a
   no-op Transition row. The Sankey filters self-links out.
3. **Trash is never purged.** After 30 days a row is unrestorable but stays
   in the DB forever. It appears in Data Export, and its Documents still count
   toward Quota.
4. **Custom Stages have no UI**, and `toCustomStageId` is not verified as owned
   by the User.
5. Creating an Application records no initial "→ applied" Transition. History
   therefore starts at the first move.
