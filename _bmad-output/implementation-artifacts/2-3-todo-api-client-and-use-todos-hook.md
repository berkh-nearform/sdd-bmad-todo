---
baseline_commit: NO_VCS
---

# Story 2.3: Todo API Client and useTodos Hook

Status: done

## Story

As a **developer**,
I want a centralized API client and state hook,
So that components share consistent data fetching and state management.

## Acceptance Criteria

1. **Given** web app with Vite proxy **When** `useTodos` mounts **Then** fetches via `src/api/todos.ts`; exposes `todos`, `isLoading`, `error`, `refetch()` (FR2)

## Tasks / Subtasks

- [x] Create `packages/web/src/types/todo.ts`
- [x] Create `packages/web/src/api/todos.ts` with `fetchTodos` / `createTodo`
- [x] Create `packages/web/src/hooks/useTodos.ts`
- [x] Unit tests in `useTodos.test.tsx`

### Review Findings

- [x] [Review][Patch] `refetch()` sets `isLoading` true — resolved 2026-06-09: split `loadTodos(isInitial)` from `refetch()`; loading only on mount.

- [x] [Review][Patch] Add explicit `refetch()` test — resolved 2026-06-09: verifies second fetch without `isLoading` toggle.

- [x] [Review][Patch] Wrap async state updates in `act()` — resolved 2026-06-09: switched to `userEvent` for Add/Complete/Refetch clicks; no act warnings.

- [x] [Review][Defer] Hook exposes `addTodo` and `completeTodo` beyond Story 2.3 minimal surface [`packages/web/src/hooks/useTodos.ts`] — Stories 2.5/3.x scope delivered together with 2.4 wiring — deferred, pre-existing

- [x] [Review][Defer] No standalone unit tests for `api/todos.ts` [`packages/web/src/api/todos.ts`] — hook tests mock API module; parseJsonResponse paths covered indirectly — deferred, pre-existing

## Dev Agent Record

### Completion Notes

- All fetch through `api/todos.ts`; no direct fetch in components
- `isLoading` true only during initial fetch cycle

### File List

- `packages/web/src/types/todo.ts`
- `packages/web/src/api/todos.ts`
- `packages/web/src/hooks/useTodos.ts`
- `packages/web/src/hooks/useTodos.test.tsx`

## Change Log

- 2026-06-08: Story 2.3 implemented — API client + useTodos hook
- 2026-06-09: Code review complete — isLoading/refetch split, refetch test added, act warnings fixed, marked done
