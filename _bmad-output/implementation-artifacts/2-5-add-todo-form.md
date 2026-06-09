---
baseline_commit: NO_VCS
---

# Story 2.5: Add Todo Form

Status: done

## Story

As a **user**,
I want to add a task quickly with my keyboard,
So that I can capture work without friction.

## Acceptance Criteria

1. Add input at top; **Enter-only** submit (UX-DR8)
2. New todo appears after successful POST + refetch (FR4, FR12)
3. Whitespace-only → inline validation, no API call (FR5, FR17)
4. >500 chars → inline validation (FR6)
5. `AddTodoForm.tsx` tests for Enter, whitespace, length (FR31)

## Tasks / Subtasks

- [x] Create `AddTodoForm.tsx` with placeholder "Add a task…"
- [x] Enter submit + inline validation
- [x] Wire `onAdd={addTodo}` in App (optimistic update)
- [x] Component tests in `AddTodoForm.test.tsx`

### Review Findings

- [x] [Review][Patch] Remove Add button — resolved 2026-06-09: Enter-only form per SD-3; full-width input only.

- [x] [Review][Patch] Update tests for Enter-only submit — resolved 2026-06-09: Add-button test replaced with "no Add button" assertion.

- [x] [Review][Patch] Add App integration test for new todo in list (FR4, FR12) — resolved 2026-06-09: Enter submit adds "Buy milk" to active list via createTodo.

- [x] [Review][Defer] Story task references `onAdded={refetch}` but App wires `addTodo` [`packages/web/src/App.tsx:16-19`] — optimistic prepend satisfies FR4 without refetch; update story artifact on patch — deferred, pre-existing

## Dev Agent Record

### Completion Notes

- No Add button per UX SD-3
- Global error banner deferred to Epic 4

### File List

- `packages/web/src/components/AddTodoForm.tsx`
- `packages/web/src/components/AddTodoForm.test.tsx`
- `packages/web/src/App.tsx`
- `packages/web/src/App.test.tsx`

## Change Log

- 2026-06-08: Story 2.5 implemented — Enter-only add form with validation
- 2026-06-09: Code review complete — Add button removed, Enter-only tests + App add flow test, marked done
