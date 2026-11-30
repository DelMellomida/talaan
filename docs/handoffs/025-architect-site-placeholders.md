# Handoff 025 — Architect — Home and About placeholders

**Base** — `9a54ddb` on `main`. Isolated patches delivered separately for site configuration and generated artwork removal.

## What was done

- Cleared the generated tagline and voice and kept the typed site configuration for the eventual human values.
- Prepared removal of `public/illustration-handmade.svg` after Site & SEO removed the only rendered reference. The previous asset is recoverable in Git history.

## Verification

- The scoped patch applied cleanly to the base. The config change passed targeted ESLint, Astro check, a 24-page build, and all 49 existing Vitest checks before the production design gate landed.

## `[NEEDS HUMAN]`

- Supply the final tagline and two or three voice sentences for `src/config/site.ts`. The voice is used on Home and About when supplied.
- Supply the handmade asset for the marked slots restored by Site & SEO on Home and About.

## Requests to other roles

- Orchestrator should integrate the config and artwork changes with the Site & SEO rendering change and verify that neither the pages nor `dist/` contain generated placeholders.
