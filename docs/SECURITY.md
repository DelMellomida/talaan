# Talaan security and privacy

## Phase 1 review of ADR 005

The design protects the contents of a locked IndexedDB vault using authenticated encryption and keeps financial queries in memory. Security supports the design moving to a feature-flagged implementation. Release sign-off remains open until the implementation and end-of-Phase-2 gates pass.

| Severity | Location | Impact | Fix recommendation | Owner |
| --- | --- | --- | --- | --- |
| High, open for the lock | Vault writes, lock and migration | A suspended or older tab can miss a notification and keep an unlocked view or write to a retired vault. | Review the Data Layer's selected coordination mechanism. Require a durable vault generation or equivalent fence checked atomically with writes and revalidate on resume before revealing financial data. Use notifications to accelerate locking. Test suspended tabs, browser restarts, and interrupted transitions. | Data Layer and App UI |
| High, open for the lock | Vault migration and deletion | A partial destination or retained plaintext can defeat protection or cause loss. | Verify the complete source-to-destination inventory and contents before an atomic switch. Preserve the prior store until explicit confirmation, show the transitional plaintext warning, and verify final removal before reporting encryption complete. Fault-test every transition. | Data Layer |
| Medium, open for the lock | Vault record inventory and metadata | Exposed business identifiers or settings can reveal financial information. Authentication of individual records alone cannot prove that every record is still present. | Enumerate every table and field before implementation. Use opaque IDs, keep only the documented metadata plus the lock flag and idle timeout readable, and ensure readable settings cannot grant access. Document record deletion and rollback limits. | Data Layer |
| High, open for encrypted backups | Backup encryption and import | Weak passphrases or work factors reduce protection. Unbounded attacker-supplied KDF parameters can stall the app. | Verify both the 15-character minimum and the PBKDF2-HMAC-SHA-256 floor of 600,000 iterations against implementation. Require bounded input and parameter ranges before derivation, a separate random salt and unique IV, authenticated metadata, and atomic validated import. Use a consistent character-count rule and preserve passphrase text during derivation. | Data Layer, verified by Security |

The current [OWASP PBKDF2 guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#pbkdf2) gives 600,000 iterations for HMAC-SHA-256 (checked 2026-11-29). Benchmark the actual unlock path and device from ADR 005. Keep the floor if the device misses the latency target and defer the lock to v1.1. The encrypted backup feature has its own release verification.

### Required wording when the lock is available

> The app lock encrypts your financial records in this browser. It protects an encrypted copy while the app is locked. Someone with access while the app is unlocked, or with software that can inspect or control your device or browser, may still see your data or capture your passphrase. Restoring an older copy of browser data can go undetected. Talaan cannot recover a forgotten passphrase. To recover your data, restore a backup you can open.

> Encrypted backups need their own passphrase. Anyone with access to an unencrypted JSON, CSV, or Excel export can read it. Keep exports somewhere you trust.

The locked-state view must also explain that encrypted record counts and sizes, opaque IDs and versions, and a small amount of vault metadata remain visible. While the old plaintext store is retained during migration, tell the user that a readable copy is still present. Browser store removal does not promise erasure from disk or swap. If the release gate fails, defer the lock. The export warning still applies.

## Threat model

Financial records and settings live in the user's browser. Backup files leave browser storage only through explicit export or import. Passphrases and derived keys are used locally. The static host serves the application and receives ordinary requests for pages and assets. There is no application endpoint for financial data. An origin change or clearing browser data can make IndexedDB inaccessible. Ask users to keep a backup they have verified, even if persistent storage is granted.

| Severity | Location | Impact | Mitigation and verification | Owner |
| --- | --- | --- | --- | --- |
| High | App rendering and the production build | Script execution on the origin can read IndexedDB or use keys and decrypted data during an unlocked session. | Render untrusted values as text, avoid HTML injection and dynamic code evaluation, enforce CSP, and inspect the built site for inline executable content. Review every approved hash with its source. | App UI, Site & SEO, Security |
| High | JSON, CSV, and XLSX import | Malformed records, oversized files or expanded workbook content can exhaust resources or leave partly applied data. | Check versions, sizes, row counts, inflated workbook limits, and every parsed field. Preview issues and apply only a validated batch in a transaction. Work with synthetic fixtures. | Data Layer |
| High | CSV and XLSX export | A spreadsheet application may interpret imported descriptions or labels as formulas. | Encode untrusted cells as literal text. Verify leading formula markers and control characters, quoting, and account/category/description fields in both formats. | Data Layer |
| High | Runtime and build dependencies | A compromised dependency or build could run privileged same-origin code. | Keep the lockfile frozen in CI. Review version, maintenance, license, and justification for runtime dependencies. Run the dependency audit on the integrated lockfile. Investigate reported vulnerabilities and route fixes to owners. | Architect, QA, Security |
| Medium | Shared devices and backups | An unlocked session or a plaintext browser profile can be inspected. Export files can outlive browser data. | Explain the lifecycle and lock limits, prefer encrypted exports in the UI, and test plain and encrypted restore. With the lock unavailable or disabled, assume someone with access to the browser profile can inspect its financial records. | App UI, Content & Docs, Security |
| Medium | Analytics, assets, and application storage | External resources can disclose browsing activity. Browser storage APIs can accidentally retain financial data or session state. | Bundle fonts, icons, and scripts locally. Inspect same-origin traffic across representative workflows. Inspect response cookies, cookie jars, localStorage and sessionStorage after use. No analytics, telemetry, service worker, or tracking integration at runtime. Search Console verification uses DNS or a static meta tag. | QA, Security |

The optional lock does not address compromised devices, password capture, physical recovery of deleted storage, a hostile same-origin script, or database rollback. Export files can be copied or shared independently of the lock. The app cannot recover data without a usable copy. No critical or high implementation finding is accepted by this Phase 1 draft.

## Response headers

Cloudflare applies `public/_headers` after Astro copies it into `dist/_headers`. In the [Workers Static Assets header format](https://developers.cloudflare.com/workers/static-assets/headers/), the first block covers the full site and requires cache revalidation. The second detaches that cache directive before assigning immutable caching to the fingerprinted `/_astro/` build namespace. Keep undigested files out of that namespace. The HSTS policy covers the serving host for one year. Subdomain inclusion and preload require a separate domain review. Cross-origin frame embedding and form submissions are denied. The application uses local event handlers for form actions.

The draft CSP permits same-origin scripts and styles and blocks inline execution, style attributes, remote origins, plugins, frames, and workers. Use external resources for authored executable code and styles. If the final Preact island or Astro build needs inline executable code or style elements, generate hashes from exact production bytes and scope each exception to its required routes. Do not use a meta CSP to widen a response header. Protect script-free structured-data serialization separately by escaping HTML-significant content. [Astro CSP configuration](https://v6.docs.astro.build/en/reference/configuration-reference/#csp)

## Integration verification

- Verify `dist/_headers` matches the authored policy, then test the Cloudflare preview responses on home, public guides, `/app`, `/app/`, 404, and fingerprinted assets. Check redirects, cache headers, cookie absence, and CSP enforcement. A generic Astro preview server does not apply Cloudflare's `_headers`.
- After App UI lands, run real browser workflows under the deployed headers. Check hydration, chart style rendering, backup import and export, no remote requests, and no financial data in localStorage or sessionStorage. Check actual IndexedDB tables and fields against Data Layer's inventory.
- Review encrypted backups once implemented. Test minimum lengths on creation, the iteration floor and parser bounds, independently generated salt and IV, authenticated envelope handling, and wrong-passphrase or tampered input leaving stored data untouched. Verify exports and logs omit the plaintext and passphrase when encryption is selected.
- To release the lock, verify full restore and migration, record substitution and tampering rejection, stale tabs, idle and manual locking, and low-end phone timing. Record the device, browser, sample count, timing, and fixture size. No lock sign-off exists yet.

## Phase 0 runtime dependency baseline

Astro (MIT) builds the static site. The Astro Preact integration (MIT) connects the tracker to Astro, and Preact (MIT) renders its interactive UI. Recheck these licenses and review transitive package licenses after Phase 1 dependencies are integrated.

The 2026-11-29 `pnpm audit --prod` run on the inherited lockfile reported one critical Astro advisory, three high sharp advisories, five moderate, and three low. The pinned versions are Astro 6.4.8 and sharp 0.34.5. Asset-only production has no on-demand image endpoint, but build and any future production runtime reachability still need owner review. Keep imported files entirely in the browser and avoid exposing preview and development services. Remediation and a clean or reviewed audit remain open for release. [Dependency upgrade request](questions/004-security-runtime-audit.md)
