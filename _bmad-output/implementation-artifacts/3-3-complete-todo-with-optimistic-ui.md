---
baseline_commit: NO_VCS
---

# Story 3.3: Complete Todo with Optimistic UI

Status: review

## Story

As a **user**,
I want to mark a task done and see it leave my active list instantly,
So that my list stays focused on what's left.

## Acceptance Criteria

1. **Given** an active todo is displayed **When** I click the complete checkbox **Then** the item disappears from the default list immediately without page reload (FR8, UX-DR2, NFR1)
2. **And** API PATCH is called in background
3. **When** API fails **Then** item reappears in active list and error is surfaced (rollback)
4. **And** after browser refresh, item remains completed and hidden from default view (FR12)
5. **And** `TodoItem.tsx` component tests cover toggle and rollback (FR31)

## Tasks / Subtasks

- [x] Extract `TodoItem.tsx` from `TodoList.tsx` (AC: #1, #5)
  - [x] Checkbox with `aria-label`, pending state (opacity 0.6, disabled), 150ms fade on success
  - [x] Respect `prefers-reduced-motion`: instant remove, no fade
  - [x] Refactor `TodoList.tsx` to render `TodoItem` per row
- [x] Update `useTodos.ts` complete flow for pending + fade + rollback (AC: #2, #3)
  - [x] Track `pendingCompleteIds` and `fadingCompleteIds`
  - [x] `completeTodo` returns promise; throws on failure for TodoItem rollback
  - [x] Expose `clearFadeComplete(id)` for post-animation cleanup
- [x] Update `App.tsx` active filter to keep fading items visible during animation (AC: #1)
- [x] Add `TodoItem.test.tsx` — toggle and rollback (AC: #5)
- [x] Update `useTodos.test.tsx` and `App.test.tsx` for new complete flow (AC: #1–#3)
- [x] Run `npm test` in `packages/web` — all tests pass

## Dev Notes

### Pre-implementation alert

**Much of the plumbing exists** from Stories 2.3–2.4:
- `useTodos.completeTodo` calls `updateTodo` with rollback on failure
- `App.tsx` filters `!todo.completed` for default view
- `TodoList` checkbox wired to `onComplete`

**Gaps for this story:**
- No `TodoItem.tsx` component (architecture requires it)
- No pending/fade UX states per EXPERIENCE.md (SD-8, 150ms fade)
- No `TodoItem` component tests (FR31)
- No App-level integration test for complete flow

### UX behavioral rules (EXPERIENCE.md)

| State | Behavior |
|-------|----------|
| Optimistic pending | Checkbox disabled; row opacity 0.6 until API confirms |
| Success | Row fades out 150ms, then removed from active list |
| Failure | Row returns to normal; global error banner |
| `prefers-reduced-motion` | Skip fade; instant remove |

### Architecture compliance

| Rule | Requirement |
|------|-------------|
| Component | `packages/web/src/components/TodoItem.tsx` |
| State | `useTodos.ts` owns pending/fading sets; components emit actions |
| API | `updateTodo(id, { completed: true })` via `api/todos.ts` |
| Tests | Co-located Vitest; mock `api/todos` in hook/App tests |

### Scope boundaries — do NOT implement

| Deferred to | Item |
|-------------|------|
| Story 3.4 | Show/hide completed toggle |
| Story 3.5 | Uncomplete and delete from reveal view |
| Epic 4 | Global error recovery polish |

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 3.3`]
- [Source: `_bmad-output/planning-artifacts/architecture.md#Component Boundaries`]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-sandbox-2026-06-08/EXPERIENCE.md`]
- [Source: `packages/web/src/hooks/useTodos.ts` — existing completeTodo baseline]

## Dev Agent Record

### Agent Model Used

Composer

### Debug Log References

### Implementation Plan

- Extract TodoItem with pending/fade UI states
- Refactor useTodos completeTodo: pending → API → fade → completed; rollback on failure
- App keeps fading completed items in active list until animation ends
- Split loadError from mutation error so list stays visible on complete rollback
- Component and integration tests for toggle, rollback, and list removal

### Completion Notes List

- Extracted `TodoItem.tsx` with pending (opacity 0.6, disabled checkbox), 150ms fade, and `prefers-reduced-motion` instant remove
- Refactored `useTodos.completeTodo`: pending → PATCH → fading → completed; throws on failure for rollback
- `App.tsx` filters active todos keeping fading items visible; `clearFadeComplete` removes after animation
- Split `loadError` from mutation `error` so completion failures show banner without hiding the list
- Added `TodoItem.test.tsx` (5 tests), updated hook/App tests; `npm test` 27/27 pass, lint clean

### File List

- `packages/web/src/components/TodoItem.tsx` (new)
- `packages/web/src/components/TodoItem.test.tsx` (new)
- `packages/web/src/components/TodoList.tsx` (updated — renders TodoItem)
- `packages/web/src/components/TodoList.test.tsx` (updated)
- `packages/web/src/hooks/useTodos.ts` (updated — pending/fade flow, loadError split)
- `packages/web/src/hooks/useTodos.test.tsx` (updated)
- `packages/web/src/App.tsx` (updated — fade filter, loadError)
- `packages/web/src/App.test.tsx` (updated — complete + rollback integration tests)

## Change Log

- 2026-06-09: Story 3.3 implemented — TodoItem extraction, optimistic complete UI with pending/fade/rollback
