# Handoff 006 — Design System — Phase 1 foundations

**Branch:** `agent/design-system` · **Commit:** `6ea9b2c` · **Date:** 2026-11-29

## What was done

- Added semantic tokens, base styling, the light and dark palettes, reduced-motion settings, and contrast-checked custom accent support. Measured every approved text/background pair and the control boundary pairs in `docs/DESIGN.md`.
- Vendored IBM Plex Sans Latin and a U+20B1 peso subset with the font license. Added a small exact Lucide glyph subset with upstream attribution and a single size/stroke wrapper. No runtime network requests or package changes.
- Added the shared Preact components and an interactive `DesignPreview` for the Site & SEO route.

## Files added (inside owned paths)

- `src/styles/`: global, tokens, component styles, accent helper, and contrast tests.
- `src/components/ui/`: the named public exports, design preview, Lucide glyphs and license.
- `public/fonts/`: two WOFF2 subsets and OFL license.
- `docs/DESIGN.md`: usage, contrast ratios, design rules, and integration details.

## How to verify

- Node 24.14.1, `pnpm install --frozen-lockfile`: passed.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`: passed. Four baseline unit tests passed. Typecheck had zero errors and warnings and one pre-existing scaffold hint. The branch build contains zero routes until Site & SEO integrates.
- Three focused accent tests passed using a Vitest include for `src/styles/**/*.test.ts`. QA will own the shared include.
- A localhost Chromium fixture bundled the actual `DesignPreview`. Axe reported zero violations for the initial preview, open dialog, and expanded chart table in both color schemes at 360px. The same fixture checked reduced motion, no horizontal page overflow, no external requests, field error semantics, Escape and focus restoration, Undo, sortable headers, arrow-key tabs, and keyboard chart-table expansion. The fixture is under the ignored worktree dependencies at `node_modules/.design-proof.mjs` for local reproduction.
- FontTools verified U+20B1 in the supplemental font and equal digit advance widths in the Latin font.

## Public interfaces other agents can rely on

Import the shared components from `src/components/ui/index.ts`. Native properties are forwarded where noted.

| Component | Props and behavior |
| --- | --- |
| `Icon` | `glyph` named glyph component. Decorative 20px/2px SVG. |
| `Button` | Native button props; `variant` defaults to `secondary`; `type` defaults to `button`. |
| `IconButton` | `glyph`, `label`, and other `Button` props; accessible label required. |
| `Field` | `label`, optional `id`, `hint`, `error`, `required`, and child callback receiving `id`, `aria-describedby`, `aria-invalid`. Spread binding onto the control. |
| `TextInput`, `MoneyInput`, `DateInput` | Native input props with fixed control type. `MoneyInput` requests decimal keyboard and leaves parsing to the caller. |
| `Select`, `Checkbox` | Native select and checkbox props. Checkbox also requires `label`. |
| `Table` | `caption`, `columns` (`id`, `label`, `cell`, optional `numeric`, `sortable`, `rowHeader`), `rows`, `rowKey`, optional `emptyMessage`, `sort`, and `onSort`. Caller controls sorting. |
| `Dialog` | `open`, `title`, optional `description`, `onDismiss`, `children`. Keep mounted so the native modal manages focus and the opener. |
| `Toast` | `message`, optional `onUndo` and `onDismiss`. Keep mounted with an empty message when idle. |
| `EmptyState` | `title`, `description`, optional `action`. |
| `Skeleton` | Optional `label` and `lines`; announces loading without animation. |
| `Badge` | `children`, optional `tone`, `glyph` required for positive, negative or warning. Positive renders a plus alongside the icon. |
| `ProgressBar` | `label`, `value`, optional `max`, `valueText`; value text remains visible. |
| `Tabs` | `label`, `tabs` (`id`, `label`, `content`, optional `disabled`), optional `initialId`. Arrow keys and Home/End move focus and selection. |
| `ChartShell` | `title`, `summary`, `state`; empty requires `message`, ready requires both `chart` and `table`. Use a non-interactive SVG and a semantic table derived from the same source. |
| `DataTableToggle` | `showing`, `controls`, `onToggle`. Links the disclosure to the table region. |
| `HandmadeSlot`, `DesignPreview` | No props. Optional slot can render statically. The separate preview module needs hydration for interaction. |

`checkAccent(color)` supplies `{ background, foreground, ratio }` for valid six-digit hex or `null` for invalid input. Apply both `--accent` and `--on-accent` values together. Import `src/styles/global.css` and preload the Latin font as documented. `data-theme` supports `light`, `dark`, and `system`.

## Decisions made

- Use locally vendored exact Lucide geometry until more icons justify a package or an expanded subset. Keep location and extension instructions in `docs/DESIGN.md`.
- Default design and status colours remain fixed and independently tested. User accent is limited to the filled primary action and carries its own contrasting label.

## Known gaps, TODOs, risks

- Verified via a localhost browser fixture. The integrated noindex demo page and repeatable QA browser gate are owned by Site & SEO and QA.
- Phase 3 sameness audit requires the integrated public site and tracker.

## `[NEEDS HUMAN]` items

- Hand-made asset: `HandmadeSlot` remains empty by design.
- The existing voice placeholder remains for Content & Docs.

## Requests to other roles

- Site & SEO: wire `/_design`, use `HandmadeSlot` on Home and About, import global CSS, and preload the Latin font.
- QA: include `src/styles/**/*.test.ts` in Vitest and check the rendered preview route with axe and keyboard coverage. See `docs/questions/006-design-system-preview-route.md`.
