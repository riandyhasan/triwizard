# Spec — Kanban board

Requirements: FR-BOARD-1…5, NFR-3.
Code: `src/server/functions/board.ts`, `src/routes/_authed/board.tsx`,
`src/components/kanban/*`, `useKanbanMove` in `src/queries/application-mutations.ts`.

## Data

`getBoard({ search, tag })` returns every non-trashed Application (all Stages,
including Terminal) ordered by `applied_at desc`, with `stageEnteredAt =
max(applied_at, latest transitioned_at)`.

## Behavior

- Columns = `KANBAN_COLUMNS` (all eight canonical Stages, in pipeline order).
- Drag-end: same column → nothing. A target not in
  `ALLOWED_TRANSITIONS[current]` → toast "Can't move X → Y" and **no request
  is sent**. Otherwise `useKanbanMove` applies the move optimistically
  (`onMutate`), calls `transitionStage`, and rolls back on error.
- Days in Stage badge: `floor(now − stageEnteredAt)` days. **> 14 → urgent**
  styling and a "No movement in over 14 days" tooltip.
- Company logo, favorite marker, quick-add FAB (opens the create dialog).
- Board search/tag live in the URL (`boardSearch`).

## Known gaps

- Cards in Custom Stages show in their anchor `current_stage` column. Custom
  columns are not rendered.
- No in-column reordering (order is always by `applied_at`).
