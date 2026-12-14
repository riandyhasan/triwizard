# Spec — Dashboard & analytics

Requirements: FR-DASH-1…4, FR-ANL-1…8, NFR-1/2.
Code: `src/server/functions/analytics.ts`, `src/routes/_authed/index.tsx`,
`src/routes/_authed/analytics.tsx`, `src/components/{sankey,charts,stats,filters}/*`,
`src/lib/search-schemas.ts`.

## Filters (URL search params)

`range` ∈ `30d | 90d | 6mo | 1yr | all | custom` (+ `from`/`to` for custom),
`jobType`, and `granularity` weekly/monthly on analytics. Params are
`.optional()` with fallbacks in the component, never `.default()`, because
defaults cause a redirect loop. Derived dates must be render-stable before they
go into a query key.

All aggregates exclude trashed Applications.

## Sankey — `getSankeyData({from,to,jobType})`

- Links = `stage_transitions` grouped by (from_stage, to_stage) where both are
  canonical, `transitioned_at` within the Period, Application matching Job Type.
  Self-links and zero values are dropped.
- Nodes = canonical Stages referenced by a link, in `STAGES` order, coloured
  by `STAGE_COLOR`.
- `total` = Applications with `applied_at` in Period.
- Rendered with d3-sankey + custom SVG (not Recharts). Export serializes the SVG
  to an image.
- Note: links are filtered by **Transition date**, while total is filtered by
  **applied date**.

## Summary cards — `getSummaryCards`

Cohort = Applications with `applied_at` in Period (and Job Type).

| Card              | Definition                                                 |
| ----------------- | ---------------------------------------------------------- |
| Total             | count of cohort                                            |
| Active            | cohort not in a Terminal Stage                             |
| Offers            | cohort with `current_stage = offer`                        |
| Avg Time-to-Offer | mean days from `applied_at` to first Transition into offer |

Each card has a delta against the Prior Period (same length, ending at `from`).
With "all" there is no delta. For Time-to-Offer, lower is better, so the arrow's
meaning is inverted.

## Analytics — `getAnalytics({from,to,jobType,granularity})`

Same cohort predicate, computed in parallel:

| Output               | Definition                                                                |
| -------------------- | ------------------------------------------------------------------------- |
| `funnel`             | per Stage: Applications that ever transitioned into it; `applied` = total |
| `overTime`           | cohort count per week/month bucket of `applied_at`                        |
| `avgTimePerStage`    | mean days between a Transition into a Stage and the next Transition       |
| `responseRateByType` | per Job Type: total, and how many have any Transition out of applied      |
| `offerRateTrend`     | per bucket: total and number that reached offer                           |
| `topCompanies`       | top 10 companies by count                                                 |
| `heatmap`            | per day over the last 365 days: applications + Transitions                |

Every chart tile can export its rows as CSV (`src/lib/csv.ts`).

## Known gaps

- Custom-Stage Transitions are invisible in the Sankey and funnel.
- NFR-1/2 performance targets have not been measured.
