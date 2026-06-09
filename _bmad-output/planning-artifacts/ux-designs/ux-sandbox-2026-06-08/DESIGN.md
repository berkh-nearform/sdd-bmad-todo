---
name: sandbox
description: Personal todo list — one calm screen, list plus add field, almost nothing else.
status: final
sources:
  - ../../prds/prd-sandbox-2026-06-08/prd.md
  - ../../prds/prd-sandbox-2026-06-08/addendum.md
  - ../../epics.md
updated: 2026-06-08
colors:
  surface-base: '#FAFAFA'
  surface-raised: '#FFFFFF'
  ink-primary: '#171717'
  ink-secondary: '#737373'
  ink-muted: '#A3A3A3'
  ink-completed: '#A3A3A3'
  border-subtle: '#E5E5E5'
  border-focus: '#404040'
  accent: '#171717'
  accent-foreground: '#FFFFFF'
  destructive: '#DC2626'
  destructive-foreground: '#FFFFFF'
  error-surface: '#FEF2F2'
  error-ink: '#991B1B'
typography:
  title:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  body:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  meta:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.4'
  link:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.4'
rounded:
  sm: 6px
  md: 8px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
  '7': 48px
  page-max: 480px
  page-gutter: 16px
components:
  add-input:
    background: '{colors.surface-raised}'
    foreground: '{colors.ink-primary}'
    border: '{colors.border-subtle}'
    border-focus: '{colors.border-focus}'
    radius: '{rounded.md}'
    padding-y: '{spacing.3}'
    padding-x: '{spacing.4}'
  todo-row:
    background: transparent
    foreground: '{colors.ink-primary}'
    divider: '{colors.border-subtle}'
    min-height: 44px
  todo-row-completed:
    foreground: '{colors.ink-completed}'
    decoration: line-through
  checkbox:
    size: 20px
    border: '{colors.border-subtle}'
    border-checked: '{colors.accent}'
    fill-checked: '{colors.accent}'
  text-link:
    foreground: '{colors.ink-secondary}'
    foreground-hover: '{colors.ink-primary}'
  error-banner:
    background: '{colors.error-surface}'
    foreground: '{colors.error-ink}'
    radius: '{rounded.sm}'
  empty-state:
    foreground: '{colors.ink-secondary}'
---

## Brand & Style

Sandbox Todo is a **personal clearing board** — not a productivity suite, not a habit game. The aesthetic is **quiet minimalism**: one screen, one list, one add field. Visual noise is the enemy. Every pixel earns its place by helping Berkh capture a task, clear the day, or recover something completed.

The posture is **calm and competent**. No mascots, no streaks, no celebration confetti. When the list clears, the screen breathes — whitespace is the reward. Restraint is the product.

Implementation stack: React + Vite + Tailwind CSS v4 (per architecture). No external UI kit named — this DESIGN.md is the full visual identity reference.

## Colors

The palette is near-monochrome on purpose. One screen should read as **paper and ink**, not a dashboard.

- **`surface-base` (`#FAFAFA`)** — page canvas. Slightly off-white so the raised input feels intentional, not default-browser-gray.
- **`surface-raised` (`#FFFFFF`)** — add input field only. List rows stay transparent on the canvas.
- **`ink-primary` (`#171717`)** — active todo text, checkbox focus, primary actions. Near-black, not pure `#000`.
- **`ink-secondary` (`#737373`)** — meta copy, "Show completed" link, empty-state text.
- **`ink-muted` / `ink-completed` (`#A3A3A3`)** — completed todo text in Reveal View. Muted + strikethrough (see Components).
- **`border-subtle` (`#E5E5E5`)** — input border, row dividers. Hairline only.
- **`border-focus` (`#404040`)** — focus ring on add input and interactive controls.
- **`accent` (`#171717`)** — checked checkbox fill. Same as ink — no second brand color in v1.
- **`destructive` (`#DC2626`)** — delete action in Reveal View only. Never used for validation errors.
- **`error-surface` / `error-ink`** — global fetch/submit failures only. Banner, not modal.

**v1 scope:** light mode only. No dark-mode tokens in v1.

Avoid: gradients, card shadows, colored category chips, success green checkmarks.

## Typography

System sans stack throughout — no custom font loading in v1. Fast, native, zero layout shift.

- **`title`** — defined for future use; **not rendered in v1**. The add field is the page anchor.
- **`body`** — todo descriptions, add input text.
- **`meta`** — empty state, error banner secondary line, completed count in link.
- **`link`** — "Show completed (n)" / "Hide completed" text controls.

No all-caps labels. No display sizes. Line length capped by `{spacing.page-max}` (480px) centered column.

## Layout & Spacing

Single-column, mobile-first, centered.

| Token | Use |
|---|---|
| `{spacing.page-max}` | Max content width 480px — list never stretches edge-to-edge on desktop |
| `{spacing.page-gutter}` | Horizontal padding 16px (320px safe) |
| `{spacing.4}` | Gap between add input and first list row |
| `{spacing.2}` | Vertical padding inside todo rows |
| `{spacing.7}` | Top/bottom page breathing room on tall viewports |

**Vertical hierarchy (UX-1):** **add input (primary)** → active list → show-completed link (when applicable) → global error banner (inline below input when visible).

Reveal View expands **in place** below the active list — no navigation, no second page.

Breakpoints: fluid 320px–1920px. Same layout at all widths; only horizontal margins grow on wide screens via centering.

## Elevation & Depth

No shadows in v1. Depth comes from **tone and spacing only**:

- Add input: white on off-white canvas (`surface-raised` on `surface-base`).
- List rows: transparent, separated by `{colors.border-subtle}` hairlines.
- Error banner: tinted `{colors.error-surface}` — the only filled block besides the input.

Banned: drop shadows, floating action buttons, sticky headers with blur.

## Shapes

- **`rounded/sm` (6px)** — error banner.
- **`rounded/md` (8px)** — add input, checkbox hit area padding.

Square checkboxes (not circular) — utilitarian, not playful. No pill buttons.

## Components

### Add input

Primary control. Full width within page column.

- Placeholder: `"Add a task…"`
- Border `{colors.border-subtle}`; on focus, border `{colors.border-focus}` + 1px outline offset.
- Submit via **Enter only** — no separate Add button in v1.
- Inline validation for empty/whitespace: `{colors.error-ink}` helper text below input, no shake animation.

### Todo row (active)

- Leading **checkbox** (20px, `{components.checkbox}`).
- Description in `{typography.body}` / `{colors.ink-primary}`.
- No trailing actions in default view — complete via checkbox only; delete is Reveal View only.
- Row divider: 1px `{colors.border-subtle}` bottom border.
- Min height 44px for touch/keyboard targets.

### Todo row (completed — Reveal View only)

- Same checkbox, checked state.
- Text: `{colors.ink-completed}` + `line-through`.
- Trailing **Delete** text button in `{colors.destructive}` — single tap, no confirmation dialog.

### Show completed control

Text link style (`{components.text-link}`).

- **When active todos remain:** whisper link below the active list.
- **When active list is empty and completed exist:** `"All clear."` empty state includes the same link.
- Collapsed label: `Show completed (n)` — count required when n > 0 (FR-13).
- Expanded label: `Hide completed`.

### Empty state

Left-aligned below add input when zero active todos.

- Zero todos ever: `"No tasks yet. Add one above."` (UX-5).
- All completed (cleared climax): `"All clear."` plus `Show completed (n)` when n > 0.

### Loading state

Subtle `"Loading…"` in `{colors.ink-secondary}` — no spinner chrome. Resolves to list, empty, or error.

### Error banner

Global fetch/submit failures. Copy per UX-6: `"Could not reach the server. Check your connection and try again."` plus **Retry** text action.

- `{components.error-banner}` styling.
- Dismisses on successful retry or next successful fetch.

### Cleared moment (motion)

When last active todo completes: row **fades out 150ms** then list reflows. No sound, toast, or confetti. Under `prefers-reduced-motion`: instant remove, no fade.

## Do's and Don'ts

| Do | Don't |
|---|---|
| One screen, one column, max 480px | Sidebars, tabs, settings screens |
| Whitespace as the cleared-state reward | Empty-state illustrations or mascot art |
| System fonts, near-monochrome palette | Custom webfonts, brand color explosions |
| Text links for secondary actions | Icon-only toolbars |
| Checkbox + strikethrough for completed | Badge counts, priority colors |
| Optimistic UI with rollback on failure | Blocking modals for every error |
| 44px minimum touch targets | Dense compact mode |
