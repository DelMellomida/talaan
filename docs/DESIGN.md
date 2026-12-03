# Talaan design system

Import `src/styles/global.css` from each Astro layout. It loads theme tokens, the two IBM Plex Sans subsets and the component styles. For the primary Latin subset, include this in the document head:

```html
<link rel="preload" href="/fonts/ibm-plex-sans-latin.woff2" as="font" type="font/woff2" crossorigin="anonymous" />
```

The upright variable Latin subset is from [Fontsource's IBM Plex Sans](https://fontsource.org/fonts/ibm-plex-sans/about), package `@fontsource-variable/ibm-plex-sans@5.3.0`. The same package’s Latin Extended WOFF2 was subset with `fontTools.subset` to U+20B1, the peso sign, and only loads when used. Both use `font-display: swap`. The font license is in `public/fonts/OFL-IBM-Plex-Sans.txt`. Use `.money` on amounts and percentages to request tabular numerals.

## Colour and theme

Set `data-theme="light"`, `data-theme="dark"` or `data-theme="system"` on `<html>`. With no explicit theme or with `system`, the OS preference applies. Use `--ink` for reading, `--muted` for supporting text, and `--brand` for links and signed income. Surfaces sit on `--background`, with `--border` for decorative divisions. Use `--outline` for boundaries that identify interactive controls. Never use the decorative border as the only cue for an input.

Ratios below use WCAG relative luminance. Each entry is light or dark foreground against that theme’s named background. Body-size text requires 4.5:1. Focus indicators and control outlines require 3:1.

| Foreground | Light page `#F6F7F9` | Light surface `#FFFFFF` | Dark page `#12161F` | Dark surface `#1B212D` |
| --- | ---: | ---: | ---: | ---: |
| Ink `#12161F` / `#F1F3F8` | 16.88 | 18.10 | 16.30 | 14.53 |
| Muted `#5B6475` / `#B1BBCD` | 5.56 | 5.96 | 9.36 | 8.34 |
| Brand and focus `#1D3FAE` / `#A8BBFF` | 8.25 | 8.84 | 9.67 | 8.62 |
| Negative `#B42318` / `#FFABA2` | 6.13 | 6.57 | 10.00 | 8.91 |
| Warning `#B54708` / `#FFC08A` | 5.06 | 5.43 | 11.34 | 10.11 |
| Outline `#737E90` / `#8591A5` | 3.83 | 4.10 | 5.68 | 5.06 |

The default filled primary action is `#FFFFFF` on `#1D3FAE` (8.84:1) and `#12161F` on `#A8BBFF` (9.67:1). `checkAccent` in `src/styles/accent.ts` validates six-digit hex and selects a label colour with at least 4.5:1 contrast. Phase 2 Settings can apply the returned pair as `--accent` and `--on-accent` together. The configurable pair is for the filled primary button. Links, status colours, and focus rings retain their tested theme tokens. An independently contrasted outline keeps the button boundary visible.

## Layout, type and interaction

- Use the display scale for page titles, the section scale for headings, and 1rem body text with 1.5 line height. Quiet metadata is 0.875rem. Maintain an ordered heading hierarchy.
- Build a left-aligned grid. Use 4, 8, 12, 16, 24, 32, 48, and 64px spacing tiers and the 6px control / 10px panel radii. At 360px, forms should stack and wide tables should scroll within their own focusable region.
- Retain visible keyboard focus. Standard controls have a 44px minimum block size. Keyboard users can reach sorts, press Escape in dialogs, move between tabs with direction keys, and show the data behind charts.
- Sources for chart previews and data tables should be the same domain series. ChartShell’s SVG slot is decorative and should contain no interactive descendants. Provide a plain summary and a real caption on the data table.
- Pair positive values with blue, a plus, and a Lucide icon. Pair over-budget or negative values with a minus or warning icon and explanatory text. Use a status label even if it repeats the symbol’s meaning.
- Name actions concretely (for example, “Add transaction”). Show what is missing or how to recover in empty states and errors. Keep the undo notice visible until the app dismisses it, and leave its live-status container mounted.
- `--motion-quick` becomes zero for reduced-motion users. Skeletons are static.

## Asset and icon conventions

Use named Lucide glyph imports from `src/components/ui/glyphs/lucide.tsx` and render them through `Icon` or `IconButton`. The subset uses the exact [Lucide](https://lucide.dev/) 1.84.0 path geometry from `lucide-static` and keeps the upstream license adjacent. For a new glyph, copy its exact `icons/<name>.svg` geometry from that package into a named component, preserving the 24-unit viewBox. Do not register a global icon map. `Icon` supplies the single size (20px), weight (2px), and hidden semantics. Use real visible text or an explicit accessible name alongside it.

The home and About routes use `HandmadeSlot` as an empty, dashed `[NEEDS HUMAN]` placeholder. The human supplies the asset and the 2–3 voice sentences. The design demo exposes the same real components that consumers import.

## Patterns to avoid

No cream, paper, notebook styling, serif headings, green accents, decorative section numbers, purple-blue gradients, fake hand-made imagery, emoji icons, icon tiles, italic coloured headline halves, tiny uppercase labels over each heading, centred body copy, dark registration boxes, joke copy, uniform typography or cramped spacing. Avoid generic “Submit”, “Error”, or “No data found” messaging. Phase 3 audits the integrated pages for these patterns.
