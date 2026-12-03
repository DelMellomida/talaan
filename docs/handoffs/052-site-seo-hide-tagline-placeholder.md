# Site & SEO handoff: hide the blank tagline marker

## Change

- Removed the conditional homepage paragraph that rendered `[NEEDS HUMAN: final tagline]` when the tagline is blank.
- Left `site.tagline` blank and preserved its source marker in `src/config/site.ts`.
- Did not add replacement copy or change other homepage content or assets.

## Files

- `src/pages/index.astro`

## Verification

- Source-only template change; parent should include it in the next build and deployment.
