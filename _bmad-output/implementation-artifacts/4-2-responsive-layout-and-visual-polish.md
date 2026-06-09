---
baseline_commit: 08c83b1f8af33ab3a75fb6884c04c5e5c714a177
---

# Story 4.2: Responsive Layout and Visual Polish

Status: done

## Story

As a **user**,
I want the app to work well on phone and desktop,
So that I can manage tasks anywhere.

## Acceptance Criteria

1. **Given** Tailwind CSS v4 is configured **When** I view the app at 320px, 768px, and 1920px widths **Then** layout remains usable with add form accessible and list readable (FR25, UX-DR7)
2. **And** page follows layout hierarchy: add input, list, error banner — no page title in v1 (UX-DR1)
3. **And** completed styling in reveal view uses strikethrough or reduced opacity (UX-DR4)

## Tasks / Subtasks

- [x] Audit current layout against DESIGN.md and EXPERIENCE.md (AC: #1–#3)
  - [x] Confirm Tailwind v4 via `@import "tailwindcss"` in `index.css`
  - [x] Document gaps: vertical order, token colors, spacing tokens
  - [x] Confirm no `<h1>` or page title rendered in `App.tsx`
- [x] Fix `App.tsx` vertical hierarchy (AC: #2)
  - [x] Order: `AddTodoForm` → `TodoList` → `ErrorBanner` (banner below list, not above form)
  - [x] Keep `main` centered column: `max-w-[480px]`, `mx-auto`, `px-4` (16px gutter), `py-12` (48px breathing)
  - [x] Page canvas `bg-[#FAFAFA]` (`surface-base`)
- [x] Align completed-row styling in `TodoItem.tsx` (AC: #3)
  - [x] Completed text: `text-[#A3A3A3]` (`ink-completed`) + `line-through`
  - [x] Active text remains `text-[#171717]` (`ink-primary`)
- [x] Verify responsive shell classes (AC: #1)
  - [x] `min-h-screen` on page shell; list rows `min-h-11` (44px touch target)
  - [x] Add input full width within column; no horizontal overflow at 320px
- [x] Add layout tests (AC: #1–#3)
  - [x] `App.test.tsx`: DOM order — add input before list content; error banner after list when visible
  - [x] `App.test.tsx`: no heading role / no page title text
  - [x] `TodoItem.test.tsx`: completed todo uses `line-through` and completed ink color class
- [x] Run `npm test` in `packages/web` — all tests pass

### Review Findings

- [x] [Review][Defer] Hardcoded hex color tokens (`#A3A3A3` etc.) scattered across component and test files with no shared constant — deferred, pre-existing pattern; design-token consolidation deferred to future
- [x] [Review][Defer] `isBeforeInDocument` test helper not exported or placed in a shared utility — deferred, no current defect; copy-paste risk only if other test files need the same assertion

## Dev Notes

### Pre-implementation alert

**Much of the responsive shell already exists** from Stories 2.4–4.1:
- `App.tsx`: `min-h-screen bg-[#FAFAFA] px-4 py-12`, `main` with `max-w-[480px] mx-auto`
- `AddTodoForm`: white raised input, full width, correct placeholder
- `TodoList` / `TodoItem`: divide rows, 44px min height, reveal view sections
- Tailwind v4 configured in `packages/web/src/index.css`

**Gaps for this story:**
- **Vertical hierarchy wrong:** `ErrorBanner` renders **above** `AddTodoForm` in `App.tsx`. DESIGN.md + UX-DR1 require: add input → list → error banner (inline below content when visible).
- **Completed color token:** `TodoItem` uses `#737373` (`ink-secondary`) for completed rows; DESIGN.md specifies `#A3A3A3` (`ink-completed`) + `line-through`.
- **No layout-order tests** proving hierarchy or absence of page title.
- **Story 4.1** placed banner at top for visibility — this story corrects order per UX spec without changing banner behavior.

### UX behavioral rules (EXPERIENCE.md, DESIGN.md)

| Rule | Requirement |
|------|-------------|
| UX-DR1 | Vertical order: add input → active list → show-completed link → error banner |
| UX-DR7 | Fluid 320px–1920px; single column; `{spacing.page-max}` 480px centered |
| UX-DR4 | Completed rows: muted `#A3A3A3` + strikethrough in reveal view |
| No title | `title` typography token exists but **not rendered** in v1 — no `<h1>` |

### Layout tokens (DESIGN.md)

| Token | Value | Tailwind equivalent |
|-------|-------|---------------------|
| `surface-base` | `#FAFAFA` | `bg-[#FAFAFA]` |
| `surface-raised` | `#FFFFFF` | `bg-white` on add input |
| `page-max` | 480px | `max-w-[480px]` |
| `page-gutter` | 16px | `px-4` |
| `spacing.7` | 48px | `py-12` |
| `ink-completed` | `#A3A3A3` | `text-[#A3A3A3]` |

### Architecture compliance

| Rule | Requirement |
|------|-------------|
| Styling | Tailwind utilities only — no custom BEM |
| Layout | `App.tsx` composes shell; components own row/input styles |
| Tests | Co-located `*.test.tsx`; jsdom for layout order (no Playwright in this story) |

### Scope boundaries — do NOT implement

| Deferred to | Item |
|-------------|------|
| Story 4.3 | Keyboard focus order, aria labels audit |
| Story 4.4 | E2E viewport / journey tests |
| Future | CSS custom properties / design-token file — use inline hex per existing pattern |
| Future | Dark mode tokens |

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 4.2`]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-sandbox-2026-06-08/DESIGN.md#Layout & Spacing`]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-sandbox-2026-06-08/EXPERIENCE.md#Responsive & Platform`]
- [Source: `packages/web/src/App.tsx` — reorder ErrorBanner]
- [Source: `packages/web/src/components/TodoItem.tsx` — completed styling]

## Dev Agent Record

### Agent Model Used

Composer

### Debug Log References

### Implementation Plan

1. Audited layout — Tailwind v4 confirmed; responsive shell already present; gaps were banner order and completed ink token.
2. Moved `ErrorBanner` below `TodoList` in `App.tsx` per UX-DR1.
3. Updated completed row color from `#737373` to `#A3A3A3` in `TodoItem.tsx`.
4. Added layout-order and no-heading tests in `App.test.tsx`; completed styling test in `TodoItem.test.tsx`.
5. Updated existing reveal-view tests in `App.test.tsx` and `TodoList.test.tsx` for new ink token.

### Completion Notes List

- ✅ Corrected vertical hierarchy: add form → list → error banner (UX-DR1)
- ✅ Aligned completed reveal styling to `ink-completed` `#A3A3A3` + line-through (UX-DR4)
- ✅ Verified responsive shell classes unchanged and adequate for 320px–1920px (FR25, UX-DR7)
- ✅ Added DOM-order and no-page-title tests; all 50 tests pass in `packages/web`

### File List

- packages/web/src/App.tsx (modified)
- packages/web/src/App.test.tsx (modified)
- packages/web/src/components/TodoItem.tsx (modified)
- packages/web/src/components/TodoItem.test.tsx (modified)
- packages/web/src/components/TodoList.test.tsx (modified)

## Change Log

- 2026-06-09: Story 4.2 implemented — layout hierarchy fix, completed ink token, layout tests (50/50 passing)
