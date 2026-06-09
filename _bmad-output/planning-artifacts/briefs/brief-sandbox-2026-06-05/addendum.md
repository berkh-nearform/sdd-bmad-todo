# Addendum — Refined PRD & Detailed Requirements

This document preserves PRD-level detail that supports architecture, UX, and story breakdown. The executive brief lives in `brief.md`.

---

## Refined Product Requirements Document

### 1. Overview

**Product:** Todo App — full-stack personal task manager  
**Version:** 1.0 (MVP)  
**Objective:** Deliver a complete, minimal todo experience: create, view, complete, and delete tasks with durable persistence and responsive UI.

### 2. Goals

| Goal | Description |
|------|-------------|
| G1 — Clarity | Users understand the app without onboarding |
| G2 — Reliability | Task data persists across sessions and refreshes |
| G3 — Responsiveness | UI updates feel immediate; layout works on mobile and desktop |
| G4 — Extensibility | Design allows future auth and multi-user without core rewrite |
| G5 — Maintainability | Codebase is simple to run, test, and extend |

### 3. User Stories

#### US-1: View todos on load
**As** an individual user, **I want** to see my todo list when I open the app **so that** I can immediately know what needs doing.

**Acceptance criteria:**
- On successful load, **active (incomplete) todos** render in the default list view
- Completed todos are **hidden by default**
- Each visible item shows description and completion state
- Creation time is available (visible or on hover/tooltip — UX decision)
- Loading indicator shown while fetching
- Empty state shown when there are zero **active** todos (even if completed todos exist)

#### US-2: Add a todo
**As** a user, **I want** to add a task with a short description **so that** I can capture work quickly.

**Acceptance criteria:**
- Input accepts text; submit via button and/or Enter key
- New todo appears in list without full page reload
- Empty or whitespace-only input is rejected with inline feedback
- Description length capped at **500 characters** (confirmed)
- Server persists item; client reflects server-assigned `id` and `createdAt`

#### US-3: Complete / uncomplete a todo
**As** a user, **I want** to mark tasks done or undo completion **so that** I can track progress accurately.

**Acceptance criteria:**
- Single action toggles `completed` boolean
- When marked complete, item **leaves the default list** (hidden by default)
- When uncompleted (via show-completed view), item returns to active list
- Completed items shown in reveal view are visually distinct (strikethrough, muted color, checkmark)
- Toggle persists to server; state survives refresh
- Optimistic UI update with rollback on API failure

#### US-4: Delete a todo
**As** a user, **I want** to remove tasks I no longer need **so that** my list stays relevant.

**Acceptance criteria:**
- Delete action removes item from list
- Deletion persists server-side via **hard delete** (confirmed; no undo, no soft-delete flag)
- Failed delete shows error; item reappears if optimistically removed

#### US-5: Show / hide completed todos
**As** a user, **I want** completed tasks hidden by default with an option to reveal them **so that** my active list stays focused.

**Acceptance criteria:**
- Default view shows only `completed: false` items
- A visible control (e.g. "Show completed" / "Hide completed" toggle or link) reveals completed items
- Toggle state is client-side preference (no server requirement for v1)
- Completed count optionally surfaced on the control (e.g. "Show completed (3)")
- When all todos are completed, default view shows empty state with path to reveal completed items

#### US-6: Recover from errors
**As** a user, **I want** clear feedback when something goes wrong **so that** I am not left guessing.

**Acceptance criteria:**
- API unreachable: non-blocking error message with retry affordance
- Validation errors: inline, actionable copy
- No unhandled exceptions surfacing as blank screens

### 4. Functional Requirements

#### 4.1 Todo data model

```json
{
  "id": "string (UUID or server-generated)",
  "description": "string, required, 1–500 chars",
  "completed": "boolean, default false",
  "createdAt": "ISO 8601 datetime, server-set on create"
}
```

#### 4.2 API contract (REST)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/todos` | List all todos, default sort `createdAt` desc; client filters active vs completed for default/hidden views |
| `POST` | `/api/todos` | Create todo; body: `{ "description": "..." }` |
| `PATCH` | `/api/todos/:id` | Partial update; `{ "completed": true }` or `{ "description": "..." }` |
| `DELETE` | `/api/todos/:id` | Remove todo |

**Response conventions:**
- `200` / `201` with JSON body on success
- `400` validation error with message
- `404` todo not found
- `500` generic server error (no stack traces to client)

#### 4.3 Frontend requirements

- Single-page or equivalent: list + add form always accessible
- Responsive: usable at 320px minimum width
- States: `loading`, `empty`, `populated`, `error`
- Accessibility baseline: keyboard operable add/toggle/delete; labels on controls
- No authentication gate in v1

#### 4.4 Backend requirements

- Persist todos to durable storage (database or file-backed store — architecture decision)
- Input validation on all write endpoints
- Consistent JSON error shape: `{ "error": "human-readable message" }`
- CORS configured for frontend origin in dev and prod

### 5. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Performance | Perceived instant UI via optimistic updates; API p95 < 300ms on Docker dev network |
| Simplicity | Minimal dependencies; clear folder structure |
| Reliability | No data loss on normal refresh; graceful API failure handling |
| Security (v1) | Sanitize/validate input; no secrets in client; prepare for auth hooks later |
| Deployability | **Docker Compose** runs frontend, backend, and persistence; documented `docker compose up` workflow |
| Tech stack | **No user preference** — architecture phase selects stack; must support containerized deployment |
| Testability | API endpoints testable independently of UI |

### 6. UX Specification Summary

#### Visual hierarchy
1. Page title / app name (minimal)
2. Add-todo input (primary action, top or sticky)
3. Todo list (bulk of viewport)
4. Global error banner (when applicable)

#### Completed task treatment (confirmed: hidden by default)
- **Default list:** active todos only
- **Reveal control:** "Show completed" toggles a secondary view or inline expansion of completed items
- **In reveal view:** strikethrough or reduced opacity; checked checkbox; uncomplete and delete still available
- Completing an item animates/removes it from the active list without page reload

#### Empty state copy (example)
> "No tasks yet. Add one above to get started."

#### Error state copy (example)
> "Could not reach the server. Check your connection and try again."

### 7. Out of Scope (v1)

- User registration, login, sessions, JWT
- Multi-user data isolation
- Task priority, due dates, reminders, notifications
- Tags, categories, subtasks, attachments
- Drag-and-drop reorder (default sort: createdAt desc)
- Full-text search
- Offline / service-worker caching
- Internationalization

### 8. Future Considerations (architecture hooks)

- `userId` column on todos table (nullable in v1)
- Auth middleware slot on API routes
- Versioned API prefix (`/api/v1/...`)
- Pagination on `GET /api/todos` when list size grows

### 9. Success Definition (testable)

A neutral tester can, without documentation:

1. Open the app and see active todos only (or empty state)
2. Add a task and see it appear in the active list
3. Mark it complete and see it leave the default list
4. Use "Show completed" to verify the task persists as completed
5. Refresh the browser — active list empty, completed item still retrievable via toggle
6. Delete the task (from completed view) and confirm it does not return on refresh

All six steps pass → v1 acceptance met.

### 10. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Scope creep (filters, auth "while we're at it") | Hold boundary in brief § Scope; defer to v2 backlog |
| Optimistic UI desync | Roll back on API error; refetch on reconnect |
| Over-engineering persistence | Start with simplest durable store that meets NFRs |
| Mobile UX neglected | Design mobile-first or test at 320px early |

---

## Relationship to downstream BMad artifacts

| Next step | Skill | Input from this addendum |
|-----------|-------|--------------------------|
| UX specifications | `bmad-ux` | §6 UX Specification, user stories |
| Architecture | `bmad-create-architecture` | §4.2 API, §4.4 backend, §8 future hooks |
| Epics & stories | `bmad-create-epics-and-stories` | §3 User Stories |
| Implementation readiness | `bmad-check-implementation-readiness` | Full brief + this addendum |
