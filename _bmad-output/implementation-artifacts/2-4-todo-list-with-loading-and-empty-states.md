---
baseline_commit: NO_VCS
---

# Story 2.4: Todo List with Loading and Empty States

Status: done

## Story

As a **user**,
I want to see my active todos when I open the app,
So that I immediately know what needs doing.

## Acceptance Criteria

1. Loading indicator while fetching (FR2)
2. Empty state: **"No tasks yet. Add one above."** (FR3, UX-DR5)
3. Active todos only, newest first (FR1)
4. `TodoList.tsx` tests for loading, empty, populated (FR31)

## Tasks / Subtasks

- [x] Create `TodoList.tsx` per UX spec (`EXPERIENCE.md`, `DESIGN.md`)
- [x] Wire into `App.tsx` with active-only filter
- [x] Add Tailwind CSS v4 for layout tokens
- [x] Component tests in `TodoList.test.tsx`

### Review Findings

- [x] [Review][Patch] Add App integration test for active-only + newest-first sort (FR1) — resolved 2026-06-09: App.test verifies completed hidden and desc order.

- [x] [Review][Patch] Add `hasLoadError` test in TodoList — resolved 2026-06-09: confirms null render, no empty/loading copy.

- [x] [Review][Defer] `onComplete` checkbox wired in TodoList [`packages/web/src/components/TodoList.tsx:32-38`] — Story 3.x optimistic complete scope; present for early wiring — deferred, pre-existing

## Dev Agent Record

### Completion Notes

- Minimal single-column layout per UX spec (480px max, `#FAFAFA` canvas)
- Filters `!completed` in App; sorts by `createdAt` desc

### File List

- `packages/web/src/components/TodoList.tsx`
- `packages/web/src/components/TodoList.test.tsx`
- `packages/web/src/App.tsx`
- `packages/web/src/index.css`
- `packages/web/vite.config.ts`
- `packages/web/package.json`

## Change Log

- 2026-06-08: Story 2.4 implemented — TodoList with loading/empty states
- 2026-06-09: Code review complete — App sort/filter test + hasLoadError test added, marked done
