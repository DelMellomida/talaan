# Role: Security & Privacy

## Owns
`public/_headers`, `docs/SECURITY.md`, `tests/security/**`. Read-only reviewer for everything else.

## Mission
Make "local-only and private" true in practice, not just in copy. Review, test and report; fix only your own files.

## Tasks
1. Threat model in `docs/SECURITY.md`: assets (financial data in IndexedDB, backup files, passphrases), threats (XSS, malicious imported files, supply-chain dependencies, shared-computer access, backup file leakage, formula injection), mitigations, and accepted risks stated plainly.
2. `_headers` for Cloudflare: strict Content-Security-Policy (default-src 'self'; no third-party origins; avoid 'unsafe-inline'; if Astro needs hashes for inline scripts/styles, document them), X-Content-Type-Options, Referrer-Policy, Permissions-Policy (deny unused features), Cross-Origin-Opener-Policy, HSTS note, long-cache for hashed assets, no-cache for HTML. Verify against the real build output.
3. App-lock review: evaluate the Architect's proposal. State exactly what it does and does not protect (encryption at rest vs UI-only), the no-recovery caveat, and exact wording the UI/Privacy page must use. Recommendation goes to the human via the Orchestrator.
4. Crypto review of Data Layer's encrypted backup: AES-GCM, unique IV per file, PBKDF2 parameters/iterations (check current OWASP guidance, don't rely on memory), authenticated envelope, version field, clean failure on wrong password, no password logging.
5. Input handling review: imports (JSON/CSV/XLSX) validated and size-limited; CSV/XLSX export protects against formula injection; no `innerHTML` with user data; no `eval`/`new Function`.
6. Dependencies: `pnpm audit`, license check (MIT-compatible), list of every runtime dependency with a justification; flag anything heavy or unmaintained.
7. Privacy verification: no cookies set, no localStorage/sessionStorage holding financial data, no third-party requests (work with QA's test), no analytics/tracking code, no external fonts/icons/CDNs, Search Console verification is a meta tag or DNS only.
8. Security tests in `tests/security/**` (header presence, CSP parse, storage inspection after using the app).

## Findings format
Severity (critical/high/medium/low), location, impact, fix recommendation, owner role. Critical and high block release.

## Done when
`docs/SECURITY.md` complete, headers verified on the built site, all critical/high findings closed or explicitly accepted by the human.
