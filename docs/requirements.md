# Triwizard — Requirements

> **Source of truth:** this file and `docs/specs/*` describe the system **as
> built** (code on `master` as of 2026-12-14). They supersede
> `docs/Job_Application_Tracker_Requirements_v1.docx`, which is kept for history
> only. Where the code and these docs disagree, the code wins and the doc gets a
> fix. Planned or desired behavior is recorded under **Known gaps**, never
> written as if it were already true.
>
> Vocabulary: see [`GLOSSARY.md`](../GLOSSARY.md).

## 1. Problem

Job seekers applying to dozens or hundreds of positions have no unified,
visual way to see where each Application stands, where Applications stall,
and which documents went where. Spreadsheets are static and offer no insight.

## 2. Goals

1. One place to record and manage every Application across its full lifecycle.
2. Show the aggregate flow from Applied to Offer / Rejected / Cancelled as a Sankey.
3. Manage Stages by drag-and-drop on a Kanban board.
4. Analytics on conversion, response, time in stage and outcomes.
5. Keep resumes and cover letters, globally or attached to Applications.
6. Keep personal data private: authentication plus strict per-User isolation.
7. _(planned)_ Prepare for interviews: follow learning Roadmaps (DSA, System
   Design, AI Development) and tie Topics to the Applications they are prep for.

## 3. Scope

**In scope:** web app (dashboard + Sankey, Kanban, Application list/detail,
analytics, documents, settings), _(planned)_ learning Roadmaps with
Topics and Materials linked to Applications, authentication with two switchable Auth
Strategies, a gated registration, GDPR export/deletion, and container deployment to
a single VM.

**Out of scope:** native mobile, email scraping, browser extension, AI job
matching, collaboration/teams, ATS integrations.

**Users:** an individual job seeker. Deployed for a single user or a small
invite-only group; every row is owned by one User, so data is multi-tenant-safe.

## 4. Functional requirements

Status: ✅ built · ⚠️ partially built / deviates (see spec) · ❌ not built

### Authentication & access — [spec](specs/auth.md)

| ID        | Requirement                                                                                                                        | Status |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------ |
| FR-AUTH-1 | Register with name, email, password (8–128 chars)                                                                                  | ✅     |
| FR-AUTH-2 | Sign in with email + password, optional "remember me"                                                                              | ✅     |
| FR-AUTH-3 | Sign out                                                                                                                           | ✅     |
| FR-AUTH-4 | Registration requires a valid Invite Token and is rate-limited per IP; fail closed if the gate is enabled with no token configured | ✅     |
| FR-AUTH-5 | Sign-in is never gated by the Invite Token                                                                                         | ✅     |
| FR-AUTH-6 | Deployment selects an Auth Strategy (`better-auth` or `custom`); accounts work under both                                          | ✅     |
| FR-AUTH-7 | (Better Auth only) email verification, password reset, change email, Google/GitHub OAuth when configured                           | ✅     |
| FR-AUTH-8 | Change password (both strategies)                                                                                                  | ✅     |
| FR-AUTH-9 | Every page except login/register requires a session; every data operation is scoped to the session's User                          | ✅     |

### Applications & pipeline — [spec](specs/applications-pipeline.md)

| ID        | Requirement                                                                                                      | Status                         |
| --------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| FR-APP-1  | Create an Application (company, role, job type, date applied; optional URL, location, salary range, tags, notes) | ✅                             |
| FR-APP-2  | Edit any field of an Application                                                                                 | ✅                             |
| FR-APP-3  | List Applications with pagination, sort, search (company/role), filters (Stage, Job Type, Tag, Favorites)        | ✅                             |
| FR-APP-4  | View Application detail with Transition history and Documents                                                    | ✅                             |
| FR-APP-5  | Delete moves the Application to Trash; Restore within 30 days                                                    | ✅                             |
| FR-APP-6  | Favorite / unfavorite                                                                                            | ✅                             |
| FR-APP-7  | Move an Application to another Stage, recording a Transition (optional note, optional back-dated time)           | ✅                             |
| FR-APP-8  | Single moves between canonical Stages obey the Allowed Transitions map                                           | ✅                             |
| FR-APP-9  | Bulk-move selected Applications to a Stage                                                                       | ⚠️ ignores Allowed Transitions |
| FR-APP-10 | Custom Stages: create, list, delete, transition into/out of                                                      | ⚠️ server only, no UI          |
| FR-APP-11 | Trashed Applications purged after 30 days                                                                        | ❌                             |

### Board — [spec](specs/board.md)

| ID         | Requirement                                                                                 | Status |
| ---------- | ------------------------------------------------------------------------------------------- | ------ |
| FR-BOARD-1 | Kanban with one column per canonical Stage, cards for every Active and Terminal Application | ✅     |
| FR-BOARD-2 | Drag a card to a column to transition; illegal moves are refused with a message, not sent   | ✅     |
| FR-BOARD-3 | Optimistic move (UI updates before the server confirms)                                     | ✅     |
| FR-BOARD-4 | Days in Stage badge, flagged stale after 14 days                                            | ✅     |
| FR-BOARD-5 | Search and Tag filter on the board; quick-add button                                        | ✅     |

### Dashboard & analytics — [spec](specs/dashboard-analytics.md)

| ID        | Requirement                                                                                         | Status |
| --------- | --------------------------------------------------------------------------------------------------- | ------ |
| FR-DASH-1 | Sankey of Transitions between canonical Stages for a Period and Job Type                            | ✅     |
| FR-DASH-2 | Export the Sankey as an image                                                                       | ✅     |
| FR-DASH-3 | Summary cards: Total, Active, Offers, Avg Time-to-Offer, each with a delta against the Prior Period | ✅     |
| FR-DASH-4 | Period presets 30d / 90d / 6mo / 1yr / all / custom, and a Job Type filter                          | ✅     |
| FR-ANL-1  | Funnel (Stage reached)                                                                              | ✅     |
| FR-ANL-2  | Applications over time (weekly/monthly)                                                             | ✅     |
| FR-ANL-3  | Average days per Stage                                                                              | ✅     |
| FR-ANL-4  | Response rate by Job Type                                                                           | ✅     |
| FR-ANL-5  | Offer rate trend                                                                                    | ✅     |
| FR-ANL-6  | Top 10 companies                                                                                    | ✅     |
| FR-ANL-7  | 365-day activity heatmap                                                                            | ✅     |
| FR-ANL-8  | Chart data exportable as CSV                                                                        | ✅     |

### Documents — [spec](specs/documents.md)

| ID       | Requirement                                                                        | Status |
| -------- | ---------------------------------------------------------------------------------- | ------ |
| FR-DOC-1 | Upload PDF or DOCX ≤ 10 MB, globally or to an Application, classified by File Type | ✅     |
| FR-DOC-2 | Type is checked by both the declared MIME type and the file's magic bytes          | ✅     |
| FR-DOC-3 | Per-User Quota of 500 MB with a visible storage meter                              | ✅     |
| FR-DOC-4 | Attach an existing Document to an Application without copying bytes                | ✅     |
| FR-DOC-5 | Download / preview only by the owning User                                         | ✅     |
| FR-DOC-6 | Delete a Document; the Stored File is removed when no other Document uses it       | ✅     |
| FR-DOC-7 | Storage backend switchable: local filesystem or S3-compatible                      | ✅     |

### Learning — [spec](specs/learning.md) · [template content](specs/learning-templates.md) · planned

| ID        | Requirement                                                                                                                    | Status |
| --------- | ------------------------------------------------------------------------------------------------------------------------------ | ------ |
| FR-LRN-1  | Create, rename, reorder, delete a Roadmap (≤50 per User)                                                                       | ✅     |
| FR-LRN-2  | Create, edit, reorder, delete Topics and one level of Subtopics (≤200 per Roadmap)                                             | ✅     |
| FR-LRN-3  | Set Topic Status: Not started / Learning / Done / Skipped                                                                      | ✅     |
| FR-LRN-4  | Materials of Kind Read, Video, Exercise (http(s) URL) or Note (markdown, ≤20k chars), ≤50 per Topic, reorderable               | ✅     |
| FR-LRN-5  | Mark a Material done; first done Material moves a Not started Topic to Learning; Done is only set by the User                  | ✅     |
| FR-LRN-6  | Roadmap Progress = Done ÷ (Topics − Skipped)                                                                                   | ✅     |
| FR-LRN-7  | Roadmap Template gallery: DSA, System Design, AI Development (built; browser smoke test pending)                               | ⚠️     |
| FR-LRN-8  | Start a Template → the User's own editable copy, in one transaction, recording template id + version; re-start allowed ("(2)") | ✅     |
| FR-LRN-9  | Link / unlink a Topic and an Application (many-to-many), from either side (built; browser smoke test pending)                  | ⚠️     |
| FR-LRN-10 | Application detail shows a Prep panel: linked Topics by Roadmap with status and "n/m Done" (built; browser smoke test pending) | ⚠️     |
| FR-LRN-11 | Topic shows "Needed for" Applications; trashed Applications hidden, links kept for Restore (built; browser smoke test pending) | ⚠️     |
| FR-LRN-12 | Notes render markdown without raw HTML; non-http(s) URLs refused; external links `noopener noreferrer`                         | ✅     |
| FR-LRN-13 | Data Export includes Roadmaps, Topics, Materials, Topic Links; Account Deletion removes them                                   | ✅     |
| FR-LRN-14 | Sidebar **Learn** entry: `/learn` (gallery + Roadmaps), `/learn/$roadmapId` (built; browser smoke test pending)                | ⚠️     |

### Account — [spec](specs/account.md)

| ID       | Requirement                                                                                | Status |
| -------- | ------------------------------------------------------------------------------------------ | ------ |
| FR-ACC-1 | Data Export of all owned data as JSON                                                      | ✅     |
| FR-ACC-2 | Account Deletion (typed "DELETE" confirmation) removes the User, all rows and Stored Files | ✅     |
| FR-ACC-3 | Light / dark theme                                                                         | ✅     |

## 5. Non-functional requirements

| ID     | Category      | Requirement                                    | Status / note                                                       |
| ------ | ------------- | ---------------------------------------------- | ------------------------------------------------------------------- |
| NFR-1  | Performance   | Dashboard < 2 s for 500 Applications           | Not measured                                                        |
| NFR-2  | Performance   | Sankey renders < 1 s for 1,000 Transitions     | Not measured                                                        |
| NFR-3  | Performance   | Kanban drag responds < 100 ms (optimistic)     | ✅ by design                                                        |
| NFR-4  | Security      | TLS in transit                                 | Expected from the reverse proxy in front of the VM; not in the repo |
| NFR-5  | Security      | Passwords hashed with a slow KDF               | ✅ scrypt via `better-auth/crypto` (v1 doc said Argon2id)           |
| NFR-6  | Security      | No SQL injection                               | ✅ Drizzle and parameterized `sql` template                         |
| NFR-7  | Security      | XSS prevention                                 | ⚠️ React escaping only; **no CSP header**                           |
| NFR-8  | Availability  | 99.5% uptime                                   | Docker `HEALTHCHECK` + `/api/health`; no external monitor           |
| NFR-9  | Scalability   | 10,000 Applications per User                   | Indexed (see spec); not load-tested                                 |
| NFR-10 | Accessibility | WCAG 2.1 AA                                    | Not audited                                                         |
| NFR-11 | Responsive    | 375 px / 768 px / 1440 px                      | Built responsive; not audited                                       |
| NFR-12 | Privacy       | GDPR export + deletion                         | ✅ FR-ACC-1/2                                                       |
| NFR-13 | Backup        | Daily DB backups, 30-day retention             | ❌ not in repo (host Postgres responsibility)                       |
| NFR-14 | Monitoring    | Error tracking, perf, uptime alerts            | ❌ not wired (Sentry externalized in the build only)                |
| NFR-15 | Isolation     | No User can read or change another User's data | ✅ `authMiddleware` + `userId` in every query                       |

## 6. Known gaps (cross-cutting)

Each spec lists its own. These are the ones that cut across specs:

- **Test coverage:** Vitest is configured but has no test files. The only
  integration test is `scripts/verify-auth.ts`. The phase verifiers
  (`verify-phase1..6`) were deleted in `a266b47`. CI runs no tests.
- **Lint is red** (~99 errors) and is not a CI gate.
- No CSP, no backups, no monitoring (NFR-7, 13, 14).
