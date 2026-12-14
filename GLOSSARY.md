# Glossary

The language of Triwizard, a personal job-application tracker. Terms here are
domain concepts only. For behavior and rules, see `docs/specs/`.

## Pipeline

**Application**
One job the user has applied to: a company, a role, the date applied, and
where it currently stands. It is the central thing being tracked.
_Avoid:_ job, opportunity, posting, lead.

**Stage**
A fixed, named step in the hiring pipeline that every user shares: Applied,
Online Assessment, Recruiter Screen, First Round, Final Interview, Offer,
Rejected / Ghosted, Cancelled by Me. When the word is unqualified, "Stage"
means one of these canonical Stages.
_Avoid:_ status, column, phase.

**Custom Stage**
A user-defined intermediate step for a pipeline that doesn't fit the canonical
Stages (e.g. "Take-home"). It is always anchored after one canonical Stage and
belongs to one user.

**Terminal Stage**
A Stage that ends an Application's journey: Offer, Rejected / Ghosted, or
Cancelled by Me. An Application in a Terminal Stage is no longer **Active**.

**Active**
An Application that is not in Trash and not in a Terminal Stage, i.e. still
"in the pipeline".

**Transition**
A recorded move of one Application from one Stage (or Custom Stage) to
another at a point in time. The history of Transitions is what the Sankey
and the analytics are built from.
_Avoid:_ status change, event.

**Allowed Transition**
A move between canonical Stages that the pipeline permits (e.g. Recruiter
Screen → First Round, but not Applied → Offer). Terminal Stages have no
outgoing Allowed Transitions.

**Rejected / Ghosted**
A single Terminal Stage covering both an explicit rejection and silence from
the employer. The two are deliberately not distinguished.

**Cancelled by Me**
A Terminal Stage meaning the user withdrew, as opposed to the employer
ending the process.

**Days in Stage**
How long an Application has sat in its current Stage, measured from its most
recent Transition (or from the date applied if it has none). Past 14 days it
is considered **stale**.

**Trash**
The holding area for deleted Applications. A trashed Application can be
**Restored** within 30 days of deletion. Trashed Applications are excluded
from every view, count and chart.
_Avoid:_ archive (Triwizard has no archive concept).

**Favorite**
A user's star on an Application, used to filter for it.

**Tag**
A free-text label on an Application (up to 20 per Application), used to
filter.

**Job Type**
The employment kind of an Application: Full-time, Part-time, Contract or
Internship.

## Insight

**Sankey / Flow**
The diagram of how Applications move between Stages, with each band's width
equal to the number of Transitions along it.

**Funnel**
For each Stage, how many Applications ever reached it. Applied always equals
the total.

**Time-to-Offer**
Days from an Application's date applied to its first Transition into Offer.

**Response**
An Application has a Response once it has moved out of Applied at all.

**Period / Prior Period**
The date range the user is looking at, and the window of equal length
immediately before it, used for trend deltas. "All time" has no Prior Period.

## Documents

**Document**
A file (resume, cover letter or other) that the user sees in a list. It is
either **global** (not tied to any Application) or attached to exactly one
Application. Each Document counts toward the user's quota at its full size.

**Stored File**
The actual bytes behind a Document. Several Documents can share one Stored
File, and it is only removed when the last Document using it is deleted.

**Attach**
To make an existing Document also appear on an Application. Attaching creates
a new Document that shares the original's Stored File. It does not copy the
bytes.

**File Type**
The user's classification of a Document: Resume, Cover Letter, or Other.

**Quota**
The total size of all of a user's Documents that is allowed (500 MB).

## Learning

**Roadmap**
A User's own learning track for one subject (e.g. DSA, System Design, AI
Development): an ordered set of Topics. It is either created from scratch or
**Started** from a Roadmap Template, after which it is the User's to edit.
_Avoid:_ course, track, curriculum, path.

**Roadmap Template**
A ready-made Roadmap shipped with Triwizard. It belongs to no User and is never
edited by one; Starting it gives the User their own copy. Later changes to a
Template do not reach copies already made.
_Avoid:_ preset, default roadmap.

**Topic**
One thing to learn inside a Roadmap (e.g. "Graphs", "Caching"), in a set
order. A Topic may hold **Subtopics**, one level deep. A Topic has a
**Topic Status**.
_Avoid:_ lesson, node, skill, module.

**Topic Status**
Where the User stands on a Topic: Not started, Learning, Done, or Skipped.
Skipped means deliberately not studied, not unfinished.

**Roadmap Progress**
The share of a Roadmap's Topics that are Done, with Skipped Topics left out of
the count.

**Material**
One thing to study under a Topic, of a **Material Kind**. It can be marked
done.
_Avoid:_ resource, link, content.

**Material Kind**
What a Material is: **Read** (article, documentation, book chapter),
**Video**, **Exercise** (a practice problem or lab), or **Note** (text the User
writes themselves). Read, Video and Exercise point somewhere outside
Triwizard; a Note does not.

**Topic Link**
A tie between a Topic and an Application, meaning "this Topic is prep for this
Application". One Application can have many Topics and one Topic can serve
many Applications.
_Avoid:_ tag (Tags are a different thing).

## Identity & access

**User**
The person who owns the data. Every Application, Transition, Custom Stage,
Document, Roadmap (with its Topics and Materials) and Topic Link belongs to
exactly one User, and no User can see another's data.

**Auth Strategy**
Which sign-in system the deployment runs: **Better Auth** (full-featured:
email verification, password reset, OAuth) or **Custom** (minimal
email/password). Accounts work under either.

**Register Gate**
The barrier in front of sign-up: a valid Invite Token plus a rate limit.
Sign-in is never gated.

**Invite Token**
The shared, rotatable code a new user must enter to register. It is low
sensitivity and is not a password.

**Data Export**
A complete download of everything a User owns, for portability (GDPR).

**Account Deletion**
Permanent removal of a User and everything they own, including Stored Files.
