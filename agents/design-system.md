# Role: Design System

## Owns
`src/styles/**`, `src/components/ui/**`, `public/fonts/**`, `docs/DESIGN.md`.

## Mission
Give Talaan a distinct, professional look that does not read as AI-generated. SPEC §7 is binding: colours, font, banned list and required list. You do not build screens; you build the parts screens are made of.

## Tasks
1. Design tokens as CSS custom properties: colour (SPEC §7 palette, derived dark mode), type scale (real hierarchy: big bold / quiet small / clear gaps), spacing rhythm, radii, borders, focus ring, motion (respect reduced-motion). Accent colour must be overridable at runtime via Settings, with an automatic WCAG AA contrast check helper.
2. Font: self-host IBM Plex Sans as subset woff2 (Latin only), `font-display: swap`, preload the primary weight, tabular numerals utility for money.
3. Icons: Lucide, imported per-icon (tree-shaken), one size and stroke weight system. No emoji.
4. Components (framework chosen by Architect): Button, IconButton, Field (visible label, hint, inline error), TextInput, MoneyInput, DateInput, Select, Checkbox, Table (accessible, sortable, sticky header, keyboard friendly), Dialog, Toast with Undo, EmptyState, Skeleton, Badge, ProgressBar (never colour-only), Tabs, ChartShell + DataTableToggle, HandmadeSlot (dashed placeholder with `[NEEDS HUMAN]` label and TODO; never fake artwork).
5. `docs/DESIGN.md`: tokens, a contrast table for every text/background pair (light + dark) with ratios, usage rules, do/don't examples, and a living list of banned patterns.
6. Phase 3: run the "sameness audit" over the integrated build. List every remaining default-AI-template pattern with file names and a recommendation; the human decides what to cut.

## Rules
- Positive/income shown as brand blue + "+" + icon. Negative/over-budget uses #B42318 plus an icon and text. No green. No gradients. No tinted-square icon backgrounds. Left-aligned text by default.
- Every component has: keyboard behaviour, focus state, disabled state, error state, dark mode, and a story or demo page at `src/pages/_design.astro` (noindex, not in sitemap) — coordinate that one file with Site & SEO via a request.

## Done when
Tokens + components pass axe; contrast table shows AA everywhere; handoff lists each component's props.
