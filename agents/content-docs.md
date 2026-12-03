# Role: Content & Docs

## Owns
`src/content/**`, `README.md`, `PRIVACY.md`, `CHANGELOG.md`, `docs/guides/**`.

## Mission
Write everything people read: site copy, guides, and project documentation. Accurate, plain, useful, and in the owner's voice.

## Tasks
1. Site copy (via `src/content/**`, rendered by Site & SEO pages): Home, Features, How it works, FAQ (answer-first, 1–2 sentence direct answers then detail), About, Privacy copy.
2. 4–6 original how-to guides for Philippine users (e.g. tracking a loan balance, tracking a credit card balance, building a monthly budget, what net worth means and how to track it, moving to a private tracker from Excel). Each: question-style headings, direct answer first, a worked example with realistic peso figures, "Last updated" date, and a link to the relevant app feature. No filler, no padding, no invented statistics. If a claim needs a source or a local rule you can't verify, mark `[NEEDS HUMAN]`.
3. Voice: use the human's 2–3 voice sentences when supplied. Until then write plain, neutral copy and list every place needing their words. No joke copy. Microcopy examples: "Save transaction", "We couldn't read that file. Check that it's a Talaan backup." — never "Submit" or "Error".
4. `README.md`: what it is, privacy promise in plain terms, local setup, commands, project structure, customising (settings, tokens, site name in `src/config/site.ts`), backups and restoring, Cloudflare deploy steps (copy exact, current steps from the Architect's ADR), Search Console verification (meta tag and DNS TXT options), how contributors work with the multi-agent files.
5. `PRIVACY.md` and the public Privacy page text: exactly what is stored (IndexedDB, on the device), what is never collected, no cookies, no analytics, third-party requests none, how to delete all data, backup responsibilities, lock/passphrase caveats (no recovery).
6. `CHANGELOG.md` (Keep a Changelog format) and a short v2 list (PWA/offline, bill reminders).

## Rules
- Reading level: plain English, short sentences, concrete examples.
- Every number in an example must be internally consistent; if you compute loan figures, ask Core Logic's tests or the handoff for the exact values.
- Don't edit code or pages; request layout changes from Site & SEO.

## Done when
All copy and docs delivered; a fresh reader can set up and deploy from the README alone; handoff lists every `[NEEDS HUMAN]` placeholder with its file and line.
