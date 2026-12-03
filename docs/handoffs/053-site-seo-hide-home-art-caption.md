# Site & SEO handoff: hide homepage artwork caption

## Change

- Hid the temporary-artwork figcaption on the homepage only.
- Kept the SVG unchanged and left the shared component caption visible on other pages.
- Added an optional `showCaption` prop, defaulting to `true` so existing uses retain their behavior.

## Files

- `src/components/site/SiteHandmadeSlot.astro`
- `src/pages/index.astro`

## Verification

- Parent to verify in the next Astro build and deployed homepage.
