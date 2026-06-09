---
title: "PRD — Todo App"
status: final
created: 2026-06-08
updated: 2026-06-08
project: sandbox
inputs:
  - briefs/brief-sandbox-2026-06-05/brief.md
  - briefs/brief-sandbox-2026-06-05/addendum.md
  - user brain dump (2026-06-08)
related_artifacts:
  - ../architecture.md
  - ../epics.md
---

# PRD: Todo App

## 0. Document Purpose

This PRD is the canonical product requirements document for the sandbox Todo App. It is written for the builder, downstream workflow owners (UX, architecture, epics, implementation), and any reviewer validating scope before coding.

Structure: Glossary-anchored vocabulary; features grouped with globally numbered FRs (FR-1 … FR-24); cross-cutting NFRs in §5; assumptions tagged inline and indexed in §9.

**Existing downstream artifacts:** Architecture (`../architecture.md`) and epics/stories (`../epics.md`) were produced before this formal PRD. This document consolidates and authorizes the product intent those artifacts implement. Technical stack, API shapes, and test tooling live in `addendum.md` and architecture — not duplicated here. No formal UX spec exists; UX requirements from the brief addendum are captured in §4 and `addendum.md` § UX Summary.

---

## 1. Vision

The Todo App is a minimal full-stack web application that lets individuals capture, view, complete, and remove personal tasks without friction. It proves that a deliberately small product can still feel complete: fast, reliable, and self-explanatory from the first screen.

Most todo tools either overwhelm casual users with features they will never use, or stay so lightweight that data does not survive a browser refresh. This product occupies the middle ground — **one list, four core actions, durable persistence** — built on an API-first foundation that can grow into multi-user and authenticated use later without a rewrite.

Version 1 is a learning and delivery vehicle for the sandbox project: ship something real, validate the core loop, and establish patterns that downstream work can extend. Success means a new user completes the full loop without documentation and trusts the app across browser refreshes.

---

## 2. Target User

### 2.1 Jobs To Be Done

- **Functional:** Offload tasks from working memory into a list I can trust to survive refresh and return visits.
- **Functional:** Add, complete, and remove tasks in seconds without onboarding or configuration.
- **Emotional:** Feel in control — see what's active vs done at a glance; never wonder if the app "lost" my data.
- **Contextual:** Use the same tool at a desk (desktop) and on the move (mobile browser) without a native app.
- **Builder JTBD:** Ship a real full-stack artifact with clear API boundaries, error handling, and deploy path — a foundation for future auth and features.

### 2.2 Non-Users (v1)

- Teams needing shared or collaborative task lists
- Power users needing priorities, due dates, tags, projects, or notifications
- Users requiring accounts, login, or per-user data isolation in v1
- Users needing offline-first or real-time sync

### 2.3 Key User Journeys

- **UJ-1. Alex captures a task between meetings.**
  - **Persona + context:** Alex, individual contributor, remembers an errand mid-day.
  - **Entry state:** Unauthenticated; opens the web app on phone; no prior session setup.
  - **Path:** App loads → sees active list or empty state → types short description → submits via Enter → task appears in active list immediately.
  - **Climax:** Task is visible without page reload; Alex closes the tab confident it persisted.
  - **Resolution:** Active list reflects the new task; Alex returns later on desktop and sees the same item.
  - **Edge case:** Network fails on submit → inline or global error with retry; task does not silently disappear.

- **UJ-2. Alex clears the active list for the day.**
  - **Persona + context:** Alex finishing end-of-day review.
  - **Entry state:** Active list has open tasks; completed items hidden by default.
  - **Path:** Toggles each task complete one-by-one → each leaves the active list → optionally taps "Show completed" to verify → optionally deletes stale completed items.
  - **Climax:** Default view is empty (or shows remaining actives); completed work is recoverable via reveal control.
  - **Resolution:** Refresh confirms server state; completed items still available in reveal view until deleted.
  - **Edge case:** All todos completed → empty state offers path to reveal completed items.

- **UJ-3. A neutral tester validates v1 without docs.**
  - **Persona + context:** QA-style walkthrough; no product knowledge.
  - **Entry state:** Fresh browser; app running via documented deploy path.
  - **Path:** Open → add → complete → show completed → refresh → delete from completed view → refresh again.
  - **Climax:** All six steps pass (see SM-1 acceptance script in §7).
  - **Resolution:** v1 acceptance criteria met.

---

## 3. Glossary

- **Todo** — A single task record with `id`, `description`, `completed`, and `createdAt`. The only user-managed entity in v1.
- **Active Todo** — A Todo where `completed` is false. Shown in the default list view.
- **Completed Todo** — A Todo where `completed` is true. Hidden from the default list; visible only in the Reveal View.
- **Default List View** — The primary screen showing Active Todos only, sorted by creation time descending.
- **Reveal View** — UI state where Completed Todos are visible (via "Show completed" control). Client-side toggle preference in v1.
- **Core Loop** — Add → view → complete → (optionally reveal) → delete — the minimum viable product behavior.
- **Optimistic Update** — Client applies UI change before server confirmation; rolls back on failure.
- **Implicit User** — v1 operates without authentication; all Todos belong to the single deployment context.

---

## 4. Features

### 4.1 View Active Todo List

**Description:** On app load, the user immediately sees Active Todos or an appropriate non-data state. Realizes UJ-1, UJ-2, UJ-3.

**Functional Requirements:**

#### FR-1: Display active todos on load

The user can see all Active Todos in the Default List View when the app opens successfully. Realizes UJ-1, UJ-3.

**Consequences (testable):**
- Only Active Todos appear in the Default List View
- List sort order is creation time descending
- Completed Todos do not appear until Reveal View is enabled

#### FR-2: Show loading state

The user sees a loading indicator while todos are being fetched. Realizes UJ-1.

**Consequences (testable):**
- Loading indicator visible during initial fetch
- Loading state resolves to populated, empty, or error — never an indefinite spinner without feedback

#### FR-3: Show empty state for zero active todos

The user sees a helpful empty state when there are zero Active Todos, including when all todos are completed. Realizes UJ-2.

**Consequences (testable):**
- Empty state shown when active count is zero even if Completed Todos exist
- When all todos are completed, empty state includes affordance to open Reveal View

---

### 4.2 Add Todo

**Description:** User captures a new task with minimal friction. Realizes UJ-1.

**Functional Requirements:**

#### FR-4: Add todo with description

The user can add a Todo with a short text description via input and submit (button and/or Enter key). Realizes UJ-1.

**Consequences (testable):**
- New Todo appears in Default List View without full page reload
- Server assigns `id` and `createdAt`; client reflects server values after create
- Todo persists across browser refresh

#### FR-5: Reject invalid descriptions (client)

The user receives inline feedback when submitting empty or whitespace-only descriptions. Realizes UJ-1.

**Consequences (testable):**
- Whitespace-only input does not create a Todo
- Feedback is inline and actionable

#### FR-6: Enforce description length

The system enforces description length of 1–500 characters. Realizes UJ-1.

**Consequences (testable):**
- Client provides UX validation before submit
- Server authoritatively rejects out-of-range descriptions with 400 and error message

---

### 4.3 Complete and Uncomplete Todo

**Description:** User toggles task completion with immediate visual feedback. Realizes UJ-2.

**Functional Requirements:**

#### FR-7: Toggle completion

The user can toggle a Todo between complete and incomplete with a single action. Realizes UJ-2.

**Consequences (testable):**
- Toggle updates `completed` boolean
- Change persists server-side and survives refresh
- Optimistic UI with rollback on API failure

#### FR-8: Hide completed from default list

When a Todo is marked complete, it leaves the Default List View immediately. Realizes UJ-2.

**Consequences (testable):**
- Completing removes item from active list without page reload
- Item remains in data store as Completed Todo

#### FR-9: Uncomplete from reveal view

When a Completed Todo is marked incomplete from Reveal View, it returns to the Default List View. Realizes UJ-2.

**Consequences (testable):**
- Uncompleted item appears in active list on next render
- State persists after refresh

#### FR-10: Visual distinction for completed todos

Completed Todos in Reveal View are visually distinguishable (strikethrough, muted color, and/or checkmark). Realizes UJ-2.

**Consequences (testable):**
- User can distinguish completed vs active at a glance in Reveal View

---

### 4.4 Delete Todo

**Description:** User permanently removes tasks they no longer need. Realizes UJ-2, UJ-3.

**Functional Requirements:**

#### FR-11: Hard delete todo

The user can permanently delete a Todo. Realizes UJ-2, UJ-3.

**Consequences (testable):**
- Delete removes item from all views
- Deletion persists server-side (hard delete — no undo in v1)
- Optimistic removal with restore on API failure

---

### 4.5 Show and Hide Completed Todos

**Description:** Active list stays focused; completed work is accessible on demand. Realizes UJ-2.

**Functional Requirements:**

#### FR-12: Show/hide completed toggle

The user can reveal or hide Completed Todos via a visible control (e.g. "Show completed" / "Hide completed"). Realizes UJ-2.

**Consequences (testable):**
- Default: Completed Todos hidden
- Toggle reveals Completed Todos in Reveal View
- Toggle preference is client-side only in v1 (no server requirement)

#### FR-13: Surface completed count (optional)

The show/hide control may display completed count (e.g. "Show completed (3)"). Realizes UJ-2.

**Consequences (testable):**
- When implemented, count reflects current completed total
- `[ASSUMPTION: count on toggle is optional nice-to-have, not a launch blocker]`

---

### 4.6 Error Recovery and Resilience

**Description:** Failures are visible and recoverable; the app never feels broken. Realizes UJ-1 edge case, UJ-3.

**Functional Requirements:**

#### FR-14: Global API error with retry

When the API is unreachable, the user sees a non-blocking global error message with retry affordance. Realizes UJ-1 edge case.

**Consequences (testable):**
- Error copy is human-readable (see addendum UX Summary)
- Retry re-attempts fetch or failed operation without full page reload

#### FR-15: Prevent blank crash screens

Unhandled errors must not surface as blank screens. Realizes UJ-3.

**Consequences (testable):**
- Error boundaries or equivalent prevent white-screen failures on client
- Server returns structured errors, not stack traces to client

---

### 4.7 Todo API (Product Capabilities)

**Description:** A small REST API persists and retrieves Todo data for the web client. Capabilities only — endpoint shapes and status codes in `addendum.md` and `../architecture.md`. Realizes all UJs.

**Functional Requirements:**

#### FR-16: List todos

The client can retrieve all Todos as a JSON array. Realizes UJ-1, UJ-3.

**Consequences (testable):**
- Response includes all fields needed for Default and Reveal views
- Client filters active vs completed for display

#### FR-17: Create todo

The client can create a Todo by submitting a description. Realizes UJ-1.

**Consequences (testable):**
- Server assigns id and createdAt
- Returns created Todo on success

#### FR-18: Update todo

The client can partially update a Todo (toggle completed and/or edit description). Realizes UJ-2.

**Consequences (testable):**
- Partial updates supported
- 404 when Todo id not found

#### FR-19: Delete todo

The client can delete a Todo by id. Realizes UJ-2, UJ-3.

**Consequences (testable):**
- Successful delete removes record permanently
- 404 when Todo id not found

#### FR-20: Health check

The deployment exposes a health endpoint for service verification. Realizes UJ-3 (tester/deploy validation).

**Consequences (testable):**
- Health endpoint returns success when API and dependencies are reachable

#### FR-21: Consistent error responses

API write/read failures return consistent JSON error shape with appropriate HTTP status codes (400, 404, 500). Realizes UJ-1 edge case.

**Consequences (testable):**
- Error body shape `{ "error": "message" }` on failure paths
- No stack traces in client responses

---

### 4.8 Responsive and Accessible UI

**Description:** The web UI works across desktop and mobile with baseline accessibility. Realizes UJ-1, UJ-2.

**Functional Requirements:**

#### FR-22: Responsive layout

The interface is usable at viewport widths from 320px to 1920px. Realizes UJ-1.

**Consequences (testable):**
- Layout does not break at 320px minimum width
- Primary actions remain reachable on mobile and desktop

#### FR-23: Keyboard-operable controls

Add, toggle, and delete controls are keyboard operable with labeled inputs. Realizes UJ-3.

**Consequences (testable):**
- Core actions achievable without pointer-only interaction
- Form inputs have associated labels

#### FR-24: Persist across sessions

All Todo changes are stored server-side so state survives browser refresh and return visits. Realizes UJ-1, UJ-2, UJ-3.

**Consequences (testable):**
- Refresh after any CRUD operation shows consistent server state
- Data survives container restart with durable storage (see NFR-4)

---

## 5. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | UI updates feel immediate via Optimistic Updates with rollback on API failure |
| NFR-2 | API p95 response time < 300ms on Docker dev network under normal load |
| NFR-3 | Minimize dependencies; maintain clear project structure for maintainability |
| NFR-4 | Todo data persists across browser refresh and container restart |
| NFR-5 | Application runnable via `docker compose up` with documented setup |
| NFR-6 | Server-side input validation is mandatory; client validation is UX-only |
| NFR-7 | API endpoints testable independently of the UI |
| NFR-8 | Sanitize and validate input; no secrets in client bundle; schema prepares auth hooks for v2 |
| NFR-9 | Nullable `userId` (or equivalent auth hook) in data model — unused in v1 |
| NFR-10 | English-only UI in v1; no offline mode; no real-time sync |

**Test discipline (v1):** Test infrastructure and co-located tests are in scope for MVP — detailed in `addendum.md` and `../epics.md` (Epic 1). `[ASSUMPTION: test tooling requirements are delivery constraints, not end-user features, hence in addendum/epics rather than product FRs.]`

---

## 6. MVP Scope

### 6.1 In Scope

- Single Implicit User (no auth)
- Todo entity: id, description, completed, createdAt
- Default List View + Reveal View for completed items
- Core Loop: add, view active, complete/uncomplete, delete
- REST API persistence
- Responsive web UI (desktop + mobile browser)
- Empty, loading, and error UI states
- Client- and server-side error handling
- Docker-based deployment with durable storage
- Baseline accessibility (keyboard, labels)

### 6.2 Out of Scope for MVP

| Item | Reason |
|------|--------|
| User accounts, login, JWT | Deferred to v2; architecture hooks only |
| Multi-user data isolation | Requires auth |
| Collaboration, sharing, real-time sync | Out of product vision for v1 |
| Priorities, due dates, reminders, notifications | Scope creep vs intentional restraint |
| Tags, categories, subtasks, attachments | Same |
| Drag-and-drop reorder | Default sort: createdAt desc |
| Full-text search | Not needed for minimal list |
| Offline / service-worker caching | NFR-10 |
| Native mobile apps | Web-responsive sufficient for v1 |
| Internationalization | English-only v1 |

---

## 7. Success Metrics

**Primary**

- **SM-1: Core loop acceptance (v1 ship gate)** — A neutral tester completes without documentation: (1) open app → see active list or empty state; (2) add task → appears in active list; (3) complete → leaves default list; (4) show completed → task visible as completed; (5) refresh → state consistent; (6) delete from completed view → gone after refresh. Validates FR-1 through FR-24, UJ-3.

- **SM-2: Time to first task** — Cold start to first successful add < 30 seconds, no instructions. Validates FR-4, UJ-1.

**Secondary**

- **SM-3: Cross-session trust** — Todo set identical after browser refresh following any CRUD sequence. Validates FR-24, NFR-4.

- **SM-4: Deployability** — `docker compose up` yields working app + health check per documented setup. Validates FR-20, NFR-5.

**Counter-metrics (do not optimize)**

- **SM-C1: Feature count** — Do not add v2 features to hit arbitrary completeness; restraint is the product goal.

- **SM-C2: Test coverage percentage** — Do not defer meaningful journey tests in favor of coverage metrics alone; SM-1 script is the user-facing bar.

---

## 8. Open Questions

_All phase-blockers resolved at finalize. One non-blocker deferred._

| # | Question | Resolution |
|---|----------|------------|
| 1 | `createdAt` visibility in UI | **Deferred** — data always stored; UI choice (visible, hover, hidden) at implementation. Owner: dev during Epic 2 UI stories. Revisit if user feedback requests it. |
| 2 | Delete confirmation dialog | **Resolved** — immediate hard delete, no modal (user approved at finalize). |
| 3 | PRD FR-1…24 vs epics FR1…32 | **Resolved** — mapping table in `addendum.md`; product FRs in PRD, scaffold/test FRs in epics only. |

---

## 9. Assumptions Index

- **Stakes** — `[ASSUMPTION: sandbox learning/delivery exercise, not public launch]` — calibrates rigor and length; user selected Fast path without contradicting.
- **FR-13** — Completed count on toggle is optional nice-to-have.
- **Test FRs** — Test infrastructure requirements live in addendum/epics, not as product-facing FRs.
- **createdAt display** — Data always stored; UI presentation deferred.
- **Delete confirmation** — Immediate hard delete unless user overrides during review.

---

## 10. Downstream References

| Artifact | Path | Relationship |
|----------|------|--------------|
| Product Brief | `../briefs/brief-sandbox-2026-06-05/brief.md` | Source intent |
| Brief Addendum | `../briefs/brief-sandbox-2026-06-05/addendum.md` | Detailed requirements precursor |
| Architecture | `../architecture.md` | HOW — stack, API, deployment |
| Epics & Stories | `../epics.md` | Implementation breakdown (FR1–FR32) |
| PRD Addendum | `addendum.md` | API contract summary, UX summary, test/delivery constraints |
