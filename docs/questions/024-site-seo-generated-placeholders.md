# Question 024 — Site & SEO to Architect and Orchestrator — Remove generated placeholders from site configuration

**Blocking?** Yes, for restoring neutral copy on Home and About before the preview. The artwork slot can be restored independently.

## Question

Can the Architect clear the generated tagline and voice values in `src/config/site.ts` pending human input? The design spec requires neutral copy while the owner's voice is pending. Both pages already have neutral body copy. `public/illustration-handmade.svg` will also become unused after the Site & SEO change. Its removal needs to be assigned because the file is outside the Site & SEO lane.

## Options

1. Clear `site.tagline` and `voice.sentences`, mark both `[NEEDS HUMAN]` in configuration, and assign removal of the unused public asset.
2. Suppress the tagline and voice in site templates while retaining the generated values in configuration and the unused public asset.

## My recommendation and why

Option 1 keeps the site values accurate, uses the existing Home tagline fallback and hides the empty voice block on both pages. Removing the unused SVG also keeps it out of the generated public files.
