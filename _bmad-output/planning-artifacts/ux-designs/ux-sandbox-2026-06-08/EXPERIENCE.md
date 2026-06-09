---
name: sandbox
status: final
sources:
  - ../../prds/prd-sandbox-2026-06-08/prd.md
  - ../../prds/prd-sandbox-2026-06-08/addendum.md
  - ../../epics.md
updated: 2026-06-08
---

# sandbox — Experience Spine

> Personal todo app. Single-surface responsive web (320px–1920px). React + Vite + Tailwind. Paired with `DESIGN.md` in this folder. **Status: final** — approved by Berkh 2026-06-08.

## Foundation

**Single-surface responsive web.** No native app, no auth, no settings screen in v1. React 19 SPA via Vite; Tailwind CSS v4 for layout; native `fetch` + hooks for data (per architecture).

`DESIGN.md` is the visual identity reference. This spine owns behavior, states, and flows. **Implicit user** — all todos belong to the deployment; solo personal use.

**Form factor:** Web, mobile-first. Usable at 320px without horizontal scroll (FR-25, UX-7).

## Information Architecture

One screen, two view states — no route changes.

| Surface / state | Reached from | Purpose |
|---|---|---|
| **Default List View** | App open (cold) | Active todos only + add input. Default on every load. |
| **Reveal View** (expanded) | "Show completed" link | Completed todos visible below actives (or alone when active list empty). Same URL, same page. |

No navigation chrome. No `/settings`, no detail pages. Modal depth: zero in v1.

**Surface closure:** Every PRD feature maps to this screen:

| Need | Surface |
|---|---|
| Add todo | Add input (always visible top) |
| View actives | Default List View |
| Complete / uncomplete | Checkbox on row |
| Delete | Reveal View row action |
| Show/hide completed | Text link toggle |
| Errors | Global banner |
| Loading / empty | Inline states on same screen |

## Voice and Tone

Microcopy. Brand posture lives in `DESIGN.md`.

| Do | Don't |
|---|---|
| "Add a task…" | "What do you want to accomplish today?" |
| "All clear." | "Amazing job! You're all done! 🎉" |
| "Show completed (3)" | "View your completed tasks" |
| "Could not reach the server." | "Error 500" / "Network request failed" |
| "No tasks yet. Add one above." | "Get started by creating your first todo!" |

Short, neutral, complete sentences. No exclamation marks in success states.

## Component Patterns

Behavioral. Visual specs in `DESIGN.md.Components`.

| Component | Use | Behavioral rules |
|---|---|---|
| **Add input** | Top of screen | Enter submits. Trim whitespace. Reject empty with inline message. Max 500 chars (client hint + server authoritative). Append row on successful POST. |
| **Todo row (active)** | Default list | Checkbox toggles complete → optimistic remove from active list. Roll back on API failure + error banner. |
| **Todo row (completed)** | Reveal View only | Checkbox toggles uncomplete → returns to active list (sorted by createdAt desc). Delete → hard delete, optimistic remove, rollback on failure. |
| **Show completed link** | Below list or in empty state | Client-side toggle; preference not persisted across refresh in v1. Count reflects server total when known. |
| **Error banner** | Top of content | Shown on fetch/submit failure. Retry re-runs last failed operation or full list fetch. |
| **Empty state** | Zero active todos | Two variants: never had todos vs all cleared (see State Patterns). |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| **Loading** | Default List View | `"Loading…"` text. Never infinite spinner without copy (FR-2). |
| **Populated** | Default List View | Active todos, newest first (FR-1). No auto-focus on load (avoids mobile keyboard pop). |
| **Empty — no todos** | Default List View | `"No tasks yet. Add one above."` (UX-5). |
| **Empty — all cleared** | Default List View | **Climax surface.** `"All clear."` + `Show completed (n)` when n > 0 (FR-3, FR-15). |
| **Reveal collapsed** | Default List View | Completed hidden. Link visible when count > 0. |
| **Reveal expanded** | Same screen | Completed block below actives (or sole block if no actives). Strikethrough + muted (FR-10). `Hide completed` link. |
| **Submit validation error** | Add input | Inline under field — empty/whitespace (FR-5). Does not trigger global banner. |
| **API error** | Global | Banner + retry (UX-6). Optimistic changes roll back (NFR-1). |
| **Optimistic pending** | Row | Checkbox disabled; row opacity 0.6 until confirm. No per-row spinner. |

## Interaction Primitives

- **Enter** — submit new todo from add input.
- **Click / Space** — toggle checkbox (keyboard operable, FR-26).
- **Tab order** — add input → active rows (checkbox) → show completed link → reveal rows (checkbox, delete) → retry in banner.
- **No drag-and-drop** in v1.
- **No inline edit** of description in v1 (PATCH supports edit at API layer; UI deferred).
- **Banned:** modals, toasts, swipe gestures, multi-select, bulk actions, undo stack.

## Accessibility Floor

Behavioral. Contrast in `DESIGN.md`.

- Every checkbox has `aria-label` including todo description snippet (max ~80 chars).
- Show/hide completed: `<button>` styled as link, not bare `<a href="#">`.
- Delete: `"Delete task: {description}"` accessible name.
- Error banner: `role="alert"`; retry is focusable button.
- Focus visible on all controls (`{colors.border-focus}`).
- Touch targets ≥ 44px row height.
- `prefers-reduced-motion`: skip row fade on complete; instant remove.

## Responsive & Platform

- **320px–1920px:** single column, `{spacing.page-max}` centered.
- **Mobile browser:** add input `type="text"` with `enterKeyHint="done"`.
- **Desktop:** same layout; delete always visible on reveal rows (not hover-only).

## Inspiration & Anti-patterns

- **Lifted from Things / minimal list apps:** one list, checkbox complete, calm empty state.
- **Lifted from paper checklists:** clearing the list *is* the satisfaction — whitespace, not gamification.
- **Rejected — Todoist/Asana density:** projects, labels, due dates — out of scope.
- **Rejected — Duolingo-style celebration:** conflicts with "cleared = quiet" hero moment.
- **Rejected — Separate "Completed" page:** Reveal View stays on same screen per minimal UI constraint.

## Key Flows

### Flow 1 — Capture a task (Berkh, mid-day)

1. Berkh opens the app in a browser tab.
2. Default List View loads — active todos or empty state.
3. He types a short description in the add input.
4. He presses Enter.
5. **Climax:** Task appears at top of active list immediately (optimistic). No page reload.
6. He closes the tab confident it persisted.

**Failure:** Network error on POST → row does not appear; banner error; input text preserved for retry.

### Flow 2 — Clear the list (Berkh, end of day) — **Hero flow**

1. Berkh opens the app. Active list has open tasks.
2. He checks each todo complete, one by one.
3. Each completion: row fades out 150ms; list shortens (optimistic).
4. Last active todo completes.
5. **Climax:** Default view shows `"All clear."` — calm whitespace, `Show completed (n)` link when n > 0. No fanfare.
6. He optionally taps Show completed to verify done work, then Hide completed.
7. He refreshes — server state matches; completed items still in reveal until deleted.

**Failure:** Toggle fails mid-session → row returns; banner offers retry. Partial clear leaves remaining actives visible — never fake "All clear."

### Flow 3 — Delete from history (Berkh, weekly tidy)

1. Berkh expands Reveal View.
2. Completed todos show strikethrough/muted.
3. He taps Delete on a stale item (no confirmation).
4. **Climax:** Item disappears immediately (optimistic); refresh confirms gone (FR-11, UJ-3 step 6).

### Flow 4 — Neutral tester (SM-1, no docs)

1. Open → active or empty.
2. Add → appears in active list.
3. Complete → leaves default list.
4. Show completed → visible as completed styling.
5. Refresh → consistent.
6. Delete from completed view → gone after refresh.

Maps to UJ-3 acceptance script in PRD §7.

## Specified Decisions

Locked at finalize (Berkh approved defaults 2026-06-08):

| ID | Decision |
|---|---|
| SD-1 | Show completed: whisper link below list when actives remain; included in `"All clear."` empty state when actives are zero |
| SD-2 | Cleared copy: `"All clear."` |
| SD-3 | Submit: Enter-only, no Add button |
| SD-4 | No page title in v1 — add field is the anchor |
| SD-5 | Delete: single tap, no confirmation |
| SD-6 | Light mode only in v1 |
| SD-7 | No description inline-edit UI in v1 |
| SD-8 | Optimistic pending: row opacity 0.6, checkbox disabled until confirm |
