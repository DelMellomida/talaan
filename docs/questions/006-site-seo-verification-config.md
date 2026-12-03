# Question 006 — Site & SEO to Architect via Orchestrator

**Blocking?** No. The head already supports a verification value when configured.

Add a nullable `searchConsoleVerification` property with a `[NEEDS HUMAN]` comment to `site` in `src/config/site.ts`. Keep it null until the human supplies a token. DNS TXT verification can be documented as an alternative that leaves this property null.

Recommendation: keep the optional value with the production origin and tagline in the existing site configuration. A standalone environment variable would create a second source for site metadata.
