# Talaan

Talaan is a free personal money tracker for accounts, transactions, budgets, loans, savings goals, and net worth. It starts in Philippine pesos and uses English. The tracker keeps the records you enter or import in your browser, without a sign-in or automatic device sync. See the [privacy notice](PRIVACY.md) for browser storage and backup details.

## Run locally

Use Node.js 24 and pnpm 10.33.0, as specified in [package.json](package.json). From a clone, run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address printed by Astro. The tracker lives at `/app/`. Start with an empty tracker or load the labelled demo data. Use the same browser profile and local address when you come back, since a different origin has separate browser storage.

`pnpm build` writes static output to `dist/`. Use `pnpm exec astro preview` to check the built output locally. The Astro preview does not apply Cloudflare's response headers.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm e2e
pnpm a11y
pnpm lighthouse
```

The unit suite uses Vitest. Playwright runs browser flows and axe accessibility checks. Lighthouse needs Chrome or Chromium available to the runner. Use only demo or fabricated data in tests.

## Back up and restore

Open **Backup & Import** to choose the right format:

| Format                      | Use                                                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Encrypted backup            | Save a full copy protected by a passphrase. Use at least 15 characters and keep the passphrase somewhere you can find later. |
| Talaan JSON or Excel backup | Save a full copy of your records and settings. Anyone with access to an unencrypted file can read it.                        |
| CSV                         | Export a table for reading or analysis, or use a mapped transaction CSV to bring transaction rows into the tracker.          |
| Original Excel tracker      | Preview an import from the supported Transactions, Accounts, Loans, and Budget sheets. Account Notes are skipped.            |

A full backup restore replaces the records and settings in the target tracker. First export a backup from that browser if you want to keep what is already there. Then choose the saved file, review the restore, and enter its passphrase if encrypted. An encrypted backup protects the downloaded file. Browser records are stored separately and the optional app lock has its own release review.

Clearing site data deletes your browser copy. Keep a backup before clearing it, switching browser profiles, moving to another device, or changing the deployed site address. Talaan cannot recover a forgotten backup passphrase.

## Customize the tracker

Use Settings to change the currency display, number and date formats, budget period start, pay cycle, categories, account types, dashboard widgets, theme, and accent. Changing the currency settings changes the display without applying an exchange rate.

For a fork, set the site name and origin in [src/config/site.ts](src/config/site.ts). The public page templates read those values. See [docs/DESIGN.md](docs/DESIGN.md) for design tokens and their contrast requirements.

## Cloudflare Pages deployment

The approved target is a static Cloudflare Pages project on the Free plan. Publish the `dist/` directory produced by `pnpm build`. The project requires no Pages Functions or Worker entry point. Follow the project release gates before creating a Pages preview or releasing to production. [Hosting decision](docs/adr/002-cloudflare-hosting.md) · [CSP verification](docs/adr/006-csp-build-integration.md)

For a Git-connected Pages project, select the repository in Cloudflare Pages and configure:

| Setting           | Value                                             |
| ----------------- | ------------------------------------------------- |
| Production branch | `main`                                            |
| Build command     | `pnpm build`                                      |
| Output directory  | `dist`                                            |
| Build environment | `NODE_VERSION=24.14.1` and `PNPM_VERSION=10.33.0` |

If the project uses Direct Upload, run the frozen install, checks, and build locally, then upload the resulting `dist/` directory to that Pages project. Select the approved deployment environment before uploading. [Cloudflare Astro setup](https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/) · [Build tool versions](https://developers.cloudflare.com/pages/configuration/build-image/) · [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

On an authorized preview, verify the HTTPS routes and redirects, the custom 404, the `noindex` policy on `/app` and `/app/`, and the effective response headers. Check that the public pages and tracker work under those headers. See the CSP decision for the separate Security sign-off required before production.

## Search Console ownership verification

Search Console is for the public website. Verification is performed with a static HTML tag or a DNS record and adds no tracking script.

- **HTML tag:** Create a URL-prefix property for the approved HTTPS origin. Choose HTML tag verification. Ask the Site & SEO owner to add the supplied `google-site-verification` meta tag to the public homepage's `<head>` through the site's verification configuration. After an authorized deployment, check the tag in the live homepage source and select **Verify** in Search Console. **[NEEDS HUMAN: Search Console verification token]** if using this method.
- **DNS TXT:** If you control DNS for a custom domain, create a Domain property and add the TXT record supplied by Search Console through the domain's DNS provider. When it is publicly visible, select **Verify**. For a hosted subdomain without DNS access, use the URL-prefix HTML tag method.

Leave the selected verification record in place. See [Google's ownership verification instructions](https://support.google.com/webmasters/answer/9008080?hl=en).

## Project structure

| Path                                                 | Purpose                                                                |
| ---------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/pages/`, `src/components/site/`, `src/content/` | Public site and guides                                                 |
| `src/app/`, `src/pages/app/`, `src/components/app/`  | Browser tracker                                                        |
| `src/contracts/`, `src/domain/`, `src/data/`         | Shared interfaces, calculations, browser storage, imports, and backups |
| `src/styles/`, `src/components/ui/`                  | Design tokens and reusable controls                                    |
| `tests/`                                             | Unit, browser, accessibility, performance, and security checks         |

Read [AGENTS.md](AGENTS.md) before contributing. [SPEC](docs/SPEC.md) defines the product, [PLAN](docs/PLAN.md) defines phase order, and [STATUS](docs/STATUS.md) records progress. Use the role branch and record handoffs under `docs/handoffs/`. See the [changelog](CHANGELOG.md) for planned changes and the v2 shortlist.

Licensed under [MIT](LICENSE).
