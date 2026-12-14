# Spec — Learning (Roadmaps, Topics, Materials)

> **Status: built** (branch `feat/learning-roadmaps`). Every part below
> describes the code. The UI was checked over HTTP but has not yet had a
> browser smoke test, so its rows in [`requirements.md`](../requirements.md)
> are ⚠️ until it does. Decisions:
> [ADR-0001](../adr/0001-original-roadmap-templates-copied-per-user.md).
> Template content: [`learning-templates.md`](learning-templates.md).

Requirements: FR-LRN-1…14.
Vocabulary: Roadmap, Roadmap Template, Topic, Subtopic, Topic Status, Roadmap
Progress, Material, Material Kind, Topic Link (see [`GLOSSARY.md`](../../GLOSSARY.md)).

## Model

```
User ─┬─< Roadmap ─< Topic ─┬─< Subtopic (a Topic, one level deep)
      │                     └─< Material
      └─< Topic Link >─ Application        (Topic ↔ Application, many-to-many)

Roadmap Template (in code, no owner) ──Start──▶ Roadmap (User's copy)
```

## Data

Schema: `src/db/app-schema.ts` (Learning section), migration
`src/db/migrations/0001_sweet_baron_zemo.sql`. All four tables (including
`topics`, `materials` and `topic_links`) carry their own `user_id` (FK →
`user`, `ON DELETE CASCADE`), so Account Deletion removes them like every other
owned table and every query scopes by `user_id` without a join (NFR-15).
Enums: `topic_status`, `material_kind`.

`roadmaps`: `title` (1–200), `description` (≤2,000, optional),
`template_id` (nullable, e.g. `dsa`), `template_version` (nullable int),
`sort_order`, timestamps.

`topics`: `roadmap_id` (FK, cascade), `parent_topic_id` (nullable FK → `topics`,
cascade), `title` (1–200), `description` (≤2,000, optional), `status`
(`not_started | learning | done | skipped`, default `not_started`),
`sort_order`, timestamps. A Topic with a parent cannot itself be a parent
(depth ≤ 2), enforced in `services/topics.ts#createTopic`. `parent_topic_id` is
set only when the Topic is created; a Topic can't be moved to a different
parent.

`materials`: `topic_id` (FK, cascade), `kind` (`read | video | exercise | note`),
`title` (1–200), `url` (≤2,048, `http:`/`https:` only), `body` (Note
markdown, ≤20,000), `source` (≤100, optional, e.g. "LeetCode"), `meta`
(≤100, optional, e.g. "Medium" or "45 min"), `is_done` (bool), `sort_order`,
timestamps. Check: `kind = 'note'` ⇒ `body` set and `url` null; otherwise
`url` set and `body` null. This is enforced both in the service and by the DB
constraint `materials_kind_fields_chk`.

`topic_links`: `topic_id` (FK, cascade), `application_id` (FK, cascade),
`created_at`; unique index `topic_links_topic_app_uq (topic_id, application_id)`. The Topic and the
Application must both belong to the session User. `NOT_FOUND` otherwise.

Indexes: `roadmaps(user_id, sort_order)`, `topics(roadmap_id, parent_topic_id, sort_order)`,
`materials(topic_id, sort_order)`, `topic_links(application_id)`, `topic_links(topic_id)`.

## Rules

| Rule                | Value                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Limits              | 50 Roadmaps / User, 200 Topics (incl. Subtopics) / Roadmap, 50 Materials / Topic → `LIMIT_REACHED`                                                                    |
| Depth               | Topic → Subtopic only; a Subtopic cannot have children → `INVALID_PARENT`                                                                                             |
| URL                 | must parse as an absolute `http(s)` URL (`src/lib/learning.ts#isHttpUrl`); `javascript:`, `data:`, `ftp:`, non-URLs → `INVALID_URL`                                   |
| Note rendering      | markdown with raw HTML **disabled**; links get `rel="noopener noreferrer" target="_blank"` (no CSP yet, NFR-7)                                                        |
| External links      | open in a new tab with `rel="noopener noreferrer"`                                                                                                                    |
| Auto status         | ticking a Material done in a `not_started` Topic sets it to `learning`. Nothing else changes Topic Status automatically                                               |
| Done is manual      | only the User sets `done`; ticking every Material does not                                                                                                            |
| No regression       | unticking Materials never changes Topic Status                                                                                                                        |
| Roadmap Progress    | `src/lib/learning.ts#roadmapProgress`: `done / (all Topics and Subtopics − skipped)`, rounded to a whole %; 0 Topics (or all skipped) → `percent: null`, shown as "—" |
| Stage independence  | Topic Status and Application Stage never change each other                                                                                                            |
| Deletion            | Topic and Roadmap deletion is permanent (no Trash) and needs a confirm dialog; cascades to Subtopics, Materials, Topic Links                                          |
| Trashed Application | its Topic Links stay (Restore brings them back) but it is hidden from every Topic's "Needed for" list and Prep counts                                                 |
| Purged Application  | its Topic Links are deleted by FK cascade (once FR-APP-11 / Account Deletion removes the row)                                                                         |
| Terminal Stage      | Applications in a Terminal Stage can still be linked and still show their links                                                                                       |

## Roadmap Templates

- Defined in code as typed, zod-validated data: `src/lib/roadmap-templates/{dsa,system-design,ai-engineering}.ts`,
  listed in display order by `ROADMAP_TEMPLATES` (`index.ts`). Each has `id`,
  `version` (int), `title`, `description`, `topics[]` (with `subtopics[]` and
  `materials[]`). Materials carry `kind`, `title`, `url`, and optionally
  `source` (`LeetCode`, `YouTube`, `GitHub`, from the host) and `meta` (the
  LeetCode difficulty). No DB table. Templates have no owner.
- The content is defined in [`learning-templates.md`](learning-templates.md).
  The code must match it. When it changes, bump `version`.
- `templateSchema` (`src/lib/roadmap-templates/schema.ts`) is the check.
  `templates.test.ts` runs it on every Template, and proves each rule with a
  bad fixture: titles 1–200, http(s) URLs only, no Notes, depth ≤ 2 (a
  Subtopic is a strict object with no `subtopics`), ≤50 Materials per
  Topic/Subtopic, ≤200 Topics incl. Subtopics. It also checks the counts
  against the content doc: DSA 16/7/73, System Design 14/9/42, AI Development
  14/0/41 (Topics/Subtopics/Materials).
- **Start** (`services/roadmap-templates.ts#startRoadmapTemplate({templateId})`)
  copies the Template into one new Roadmap, with its Topics and Materials, in
  **one transaction**: the Roadmap goes through the same `insertRoadmap` as
  `createRoadmap` (user-row lock, 50 limit, appended last), and the tree goes
  in as three bulk inserts with ids generated in the app. Statuses start at
  `not_started` and `is_done=false`. It records `template_id` and
  `template_version`.
- Starting the same Template again is allowed. The title gets a suffix:
  "DSA (2)", "DSA (3)" and so on, using the first free number among the User's
  Roadmap titles (`src/lib/learning.ts#nextCopyTitle`).
- Updating a Template never touches existing copies (ADR-0001).

## Operations (server functions, all behind `authMiddleware`)

Server fns live in `src/server/functions/learning.ts`. Each one only calls a
service in `src/server/services/` with `(context.userId, data)`. Integration
tests in `tests/integration/` exercise the services. Input schemas are in
`src/lib/learning.ts`. A reorder checks the ids with
`services/order.ts#assertExactSet`.

| Fn                             | Behavior                                                                                                                                                                                                                                                                         | Errors                                                          |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `listRoadmapTemplates`         | each Template's id, title, description, version and `topicCount` (top-level Topics), plus the User's copies of it (`copies: [{id, title}]`, matched by `template_id`)                                                                                                            | —                                                               |
| `startRoadmapTemplate`         | see above; input `{templateId}`; returns `{id}` of the new Roadmap                                                                                                                                                                                                               | `NOT_FOUND`, `LIMIT_REACHED`                                    |
| `getRoadmaps`                  | the User's Roadmaps in `sort_order`, each with `progress: {done, counted, percent}`                                                                                                                                                                                              | —                                                               |
| `getRoadmap`                   | Roadmap + `progress` + Topic tree (`topics[].subtopics[]`, by `sort_order`), each Topic and Subtopic with its `materials[]`. plus `neededFor: [{id, company, role}]`, the linked Applications that are not trashed                                                               | `NOT_FOUND`                                                     |
| `create/update/deleteRoadmap`  | CRUD. Title 1–200 (trimmed), description ≤2,000. A new Roadmap goes last (`max(sort_order)+1`). The limit check holds a lock on the `user` row                                                                                                                                   | `NOT_FOUND`, `LIMIT_REACHED`                                    |
| `reorderRoadmaps`              | `{ids}` must be exactly the User's Roadmaps; sets `sort_order` in one transaction (added for FR-LRN-1's "reorder")                                                                                                                                                               | `INVALID_ORDER`                                                 |
| `create/update/deleteTopic`    | CRUD incl. `parentTopicId`, `status`. The parent must be a top-level Topic in the same Roadmap and owned by the User, else `INVALID_PARENT`. A new Topic goes last among its siblings. Delete is permanent and cascades                                                          | `NOT_FOUND`, `INVALID_PARENT`, `LIMIT_REACHED`                  |
| `reorderTopics`                | `{roadmapId, parentTopicId \| null, ids}`: the ids must be exactly the Topics at that level (top level or one Topic's Subtopics). Another User's Roadmap → `NOT_FOUND`                                                                                                           | `NOT_FOUND`, `INVALID_ORDER`                                    |
| `reorderMaterials`             | `{topicId, ids}`: the ids must be exactly that Topic's Materials                                                                                                                                                                                                                 | `NOT_FOUND`, `INVALID_ORDER`                                    |
| `create/update/deleteMaterial` | CRUD. The Kind is fixed at creation. Read/Video/Exercise need an http(s) `url` (missing or not http(s) → `INVALID_URL`) and no `body`. A Note needs a `body` and no `url` (`INVALID_MATERIAL`). Update checks the merged fields against the same rules. A new Material goes last | `NOT_FOUND`, `INVALID_URL`, `INVALID_MATERIAL`, `LIMIT_REACHED` |
| `toggleMaterialDone`           | flips `is_done`; in the same transaction, a tick to done moves a `not_started` Topic to `learning` (and nothing else)                                                                                                                                                            | `NOT_FOUND`                                                     |
| `linkTopic` / `unlinkTopic`    | `{topicId, applicationId}`. The Topic and the Application must both be the User's; `linkTopic` also refuses a trashed Application. Linking is idempotent (`ON CONFLICT DO NOTHING`); unlinking a pair that isn't linked is a no-op                                               | `NOT_FOUND`                                                     |
| `getApplicationPrep`           | `{applicationId}` → `[{roadmapId, roadmapTitle, done, total, topics: [{id, title, status}]}]` in Roadmap then Topic order. `done/total` ("n/m Done") counts Done among the linked Topics in that Roadmap. A trashed Application → `NOT_FOUND`, like its detail page              | `NOT_FOUND`                                                     |
| `searchTopics`                 | `{query}`: Topic title `ILIKE` across the User's Roadmaps (`%`, `_` and `\` are matched literally), at most 50, with `roadmapId`/`roadmapTitle`/`status`                                                                                                                         | —                                                               |

## UI

- Sidebar entry **Learn** (`GraduationCap` icon) → `/learn`
  (`src/routes/_authed/learn/index.tsx`):
  - **Your Roadmaps**: a card per Roadmap with title, progress bar and "n of m
    Topics done · p%" ("—" when nothing counts), reorderable, plus a "New
    Roadmap" button that creates the Roadmap and opens it.
  - **Templates**: a gallery of the three Templates with Topic count. "Start"
    copies the Template and opens the copy. When the User has copies, the
    button reads "Start again" and each copy gets a "Started → open" link.
- `/learn/$roadmapId` (`$roadmapId.tsx`): title (rename), delete with a
  confirm dialog, description, progress bar, and an ordered list of collapsible
  Topics (`components/learning/topic-item.tsx`). Each Topic row has:
  - a status chip you click to change it (`topic-status-chip.tsx`), rename, and
    delete with a confirm dialog;
  - "Needed for": linked Application chips (each opens the Application, × to
    unlink) and an "Add to Application" picker fed by `getApplicationOptions`
    (non-trashed Applications) (`needed-for.tsx`);
  - its Materials (`material-item.tsx`), each with a kind icon (Read / Video /
    Exercise / Note), a done checkbox, `source · meta`, and an external link
    opening in a new tab with `rel="noopener noreferrer"`. Notes expand inline
    and render through `NoteMarkdown`;
  - its Subtopics, rendered the same way one level down, and "+ Material" /
    "+ Subtopic" forms (`add-material-form.tsx` checks http(s) URLs before
    submitting);
  - reordering of Roadmaps, Topics, Subtopics and Materials by drag
    (`@dnd-kit`, pointer or keyboard on the grip handle) or up/down buttons
    (`sortable-list.tsx`). Reordering stays within one level: a Topic can't be
    dragged into another parent.
- Note rendering (`components/learning/note-markdown.tsx`, `react-markdown`):
  raw HTML is shown as text, never rendered. Only http(s) links become `<a>`
  (`target="_blank" rel="noopener noreferrer"`); any other link is plain text.
- Application detail `/applications/$applicationId`: a **Prep** card
  (`prep-panel.tsx`) listing linked Topics grouped by Roadmap (each Roadmap
  links to it), with status chips, "n/m Done" and × to unlink, plus a "Link
  Topic" picker that searches the User's Topics (`searchTopics`, 250 ms
  debounce).
- Queries and mutations: `src/queries/learning.ts`. All keys sit under
  `['learning', …]` (`src/lib/query-keys.ts`), and every mutation invalidates
  that prefix. Domain error codes become toasts.
- Board, dashboard and analytics: unchanged.

## Known gaps

- **Browser smoke test pending**: the UI was checked over HTTP only (pages
  return 200 with the Topic tree, Needed for chips and Prep markup). Nobody has
  clicked through it in a browser yet.
- An unknown or foreign `/learn/$roadmapId` returns HTTP 500 during SSR and
  then shows the "Roadmap not found" error component. This is the same pattern
  as `/applications/$applicationId`.
- Every Topic starts expanded, so a full Template (~100 rows) server-renders
  to ~750 KB of unminified dev HTML, mostly inline icons. Collapsing Topics by
  default would cut that.
- Markdown images in Notes are rendered (with react-markdown's default URL
  sanitising), so a Note can load a remote image. There is still no CSP
  (NFR-7).
- A Topic can't be moved to another parent or another Roadmap. Delete and
  re-create it instead.

## Account integration

- **Data Export** (FR-ACC-1) adds `roadmaps`, `topics`, `materials` and
  `topicLinks` to the JSON (`services/account.ts#exportUserData`).
- **Account Deletion** (FR-ACC-2): FK cascade from `user` covers it. Nothing
  is stored as a file.

## Out of scope (for now)

Graph or canvas view of a Roadmap · an ML-fundamentals Template · uploading
files as Materials · sharing Roadmaps between Users · pushing Template updates
to existing copies · Learning analytics on the dashboard · automatic URL health checks.
