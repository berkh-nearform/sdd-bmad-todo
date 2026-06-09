---
baseline_commit: 23449371c7f7d920d6df28c683b3f126d993295a
---

# Story 3.5: Uncomplete and Delete from Reveal View

Status: done

## Story

As a **user**,
I want to undo completion or delete tasks from the completed view,
So that I can correct mistakes or clean up finished work.

## Acceptance Criteria

1. **Given** completed todos are revealed **When** I uncheck a completed todo **Then** it returns to the active list (FR9)
2. **When** I delete a completed todo **Then** it is permanently removed and does not return on refresh (FR11)
3. **And** optimistic UI with rollback applies to delete in reveal view (NFR1)
4. **And** `TodoItem.tsx` tests cover uncomplete and delete actions (FR31)

## Tasks / Subtasks

- [x] Add `deleteTodo` to `api/todos.ts` (AC: #2)
- [x] Add `uncompleteTodo` and `deleteTodo` to `useTodos.ts` (AC: #1–#3)
  - [x] `uncompleteTodo`: PATCH `{ completed: false }`, pending state, rollback on failure
  - [x] `deleteTodo`: optimistic remove, DELETE API, restore + error on failure
- [x] Update `TodoItem.tsx` for reveal-view actions (AC: #1, #2, #4)
  - [x] Enable checkbox on completed rows; call `onUncomplete` when unchecked
  - [x] Trailing Delete button (`#DC2626`) when `onDelete` provided; `aria-label` per UX
- [x] Wire `TodoList.tsx` and `App.tsx` — pass uncomplete/delete only to completed section (AC: #1–#3)
- [x] Add `TodoItem.test.tsx` coverage for uncomplete and delete (AC: #4)
- [x] Add `App.test.tsx` integration tests for uncomplete and delete flows (AC: #1–#3)
- [x] Run `npm test` in `packages/web` — all tests pass

## Dev Notes

### Pre-implementation alert

**Existing from Stories 3.1–3.4:**
- DELETE API exists (`packages/api/src/routes/todos.ts`)
- PATCH uncomplete (`completed: false`) tested in API
- Reveal view renders completed `TodoItem` rows with disabled checkbox (Story 3.4 review defer)
- `useTodos` has `completeTodo` with pending/fade pattern

**Gaps for this story:**
- No `deleteTodo` in `api/todos.ts` or `useTodos.ts`
- No `uncompleteTodo` in `useTodos.ts`
- `TodoItem` disables checkbox on completed rows; no delete button
- No TodoItem tests for uncomplete/delete

### UX behavioral rules (EXPERIENCE.md)

| State | Behavior |
|-------|----------|
| Reveal row checkbox | Uncheck → uncomplete → item moves to active list (createdAt desc) |
| Reveal row delete | Single tap, no confirmation; optimistic remove, rollback on failure |
| Delete label | `Delete task: {description}` accessible name |
| Delete styling | Text button in `#DC2626` (destructive) |

### Architecture compliance

| Rule | Requirement |
|------|-------------|
| API client | `deleteTodo` in `api/todos.ts` |
| State | `uncompleteTodo`, `deleteTodo` in `useTodos.ts` |
| Component | `TodoItem.tsx` — checkbox + delete button; delete Reveal View only |
| Tests | Co-located Vitest; mock `api/todos` in hook/App tests |

### Scope boundaries — do NOT implement

| Deferred to | Item |
|-------------|------|
| Epic 4 | E2E delete/uncomplete journey |

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 3.5`]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-sandbox-2026-06-08/EXPERIENCE.md`]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-sandbox-2026-06-08/DESIGN.md`]

## Dev Agent Record

### Agent Model Used

Composer

### Debug Log References

### Implementation Plan

- Add deleteTodo API client
- Add uncompleteTodo and optimistic deleteTodo to useTodos
- Enable completed-row checkbox + delete button in TodoItem
- Wire TodoList/App and add tests

### Completion Notes List

- Added `deleteTodo` API client calling `DELETE /api/todos/:id` with error parsing
- Added `uncompleteTodo` (PATCH `completed: false`, pending state, error rollback) and `deleteTodo` (optimistic remove, restore on failure) to `useTodos`
- `TodoItem` enables checkbox on completed rows via `onUncomplete`; trailing Delete button when `onDelete` provided
- `TodoList` passes uncomplete/delete handlers only to completed section; `App` wires hook methods
- Added 4 TodoItem tests + 3 App integration tests; updated TodoList reveal test; `npm test` 41/41 pass

### File List

- `packages/web/src/api/todos.ts` (updated — deleteTodo client)
- `packages/web/src/hooks/useTodos.ts` (updated — uncompleteTodo, deleteTodo, pendingUncompleteIds)
- `packages/web/src/hooks/useTodos.test.tsx` (updated — deleteTodo mock)
- `packages/web/src/components/TodoItem.tsx` (updated — uncomplete + delete actions)
- `packages/web/src/components/TodoItem.test.tsx` (updated — uncomplete/delete tests)
- `packages/web/src/components/TodoList.tsx` (updated — wire reveal actions)
- `packages/web/src/components/TodoList.test.tsx` (updated — reveal actions test)
- `packages/web/src/App.tsx` (updated — wire uncomplete/delete)
- `packages/web/src/App.test.tsx` (updated — uncomplete/delete integration tests)

## Change Log

- 2026-06-09: Story 3.5 implemented — uncomplete and delete from reveal view with optimistic delete rollback
- 2026-06-09: Code review complete — all ACs satisfied; deferred edge cases documented

### Review Findings

- [x] [Review][Defer] `uncompleteTodo` waits for API before state update (no optimistic move) [useTodos.ts:127] — deferred, pending opacity provides feedback; AC does not require optimistic uncomplete
- [x] [Review][Defer] `deleteTodo` rollback may mis-order if concurrent mutations occur during slow DELETE [useTodos.ts:162] — deferred, v1 single-user; unlikely race
- [x] [Review][Defer] Narrow ref/state window allows delete during in-flight uncomplete [useTodos.ts:149,TodoItem.tsx:103] — deferred, UI disables both actions via `isPending` in normal use
- [x] [Review][Defer] No `useTodos` unit tests for `uncompleteTodo`/`deleteTodo` [useTodos.test.tsx] — deferred, App integration + TodoItem tests satisfy FR31
- [x] [Review][Defer] `showCompleted` stays true when last completed todo deleted [useTodos.ts:175] — deferred, same edge case as Story 3.4
- [x] [Review][Defer] `localeCompare` sort for ISO dates in delete rollback [useTodos.ts:164] — deferred, pre-existing App.tsx pattern
