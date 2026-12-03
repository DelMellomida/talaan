# Talaan — Product & Technical Spec (single source of truth)

## 1. Product
- Name: Talaan (kept in ONE config file `src/config/site.ts` so it can be renamed). Tagline: propose plain options for the human to pick.
- A private money tracker for cash, bank and savings accounts, credit cards, loans, salary/income, budgets, savings goals and net worth over time. All data stays in the user's browser. No accounts, no server, no sync.
- Primary audience: Philippines (default PHP, ₱), English only, usable anywhere.
- Replaces an existing Excel tracker; the logic below must match it.

## 2. Fixed decisions (do not change without a human-approved question)
- Stack: Astro (static output) + ONE small UI island framework (Svelte or Preact; Architect decides and records an ADR) + TypeScript. Public pages are static HTML; the tracker lives at /app as a client-side app.
- Storage: IndexedDB via Dexie. No backend/database/accounts. Call navigator.storage.persist(); explain plainly in the UI that clearing browser data deletes everything without a backup.
- Backups: export/import JSON, CSV, Excel (.xlsx), plus optional password-encrypted backup (WebCrypto AES-GCM, PBKDF2 high iterations). "Last backup" status and a gentle nudge.
- Hosting: Cloudflare static hosting (use what Cloudflare currently recommends for static sites; check current docs and record in an ADR). No server code.
- Analytics: NONE. Only Google Search Console (verification via DNS TXT or meta tag; document in README). No cookies, no tracking scripts, no third-party requests.
- No PWA/service worker/offline in v1 (v2; don't block architecturally).
- Licence MIT. Must run on Cloudflare's free tier.

## 3. v1 scope (port the spreadsheet logic exactly)
- Accounts: types Cash, Checking, Savings, Investment, Credit Card, Loan. Opening balance each. Credit cards: limit and due day.
- Transactions: Date, Description, Category, Type, Account (from), To Account, Amount (always positive). Types: Income, Expense, Transfer, Debt Payment.
  - Asset balance = opening + Income(acct) − Expense(acct) − Transfer(from) − DebtPayment(from) + Transfer(to) + DebtPayment(to).
  - Credit card balance owed = opening + Expense(acct) + Transfer(from) + DebtPayment(from) − Income(acct) − Transfer(to) − DebtPayment(to).
  - Loan balance from the loan model.
- Loans: principal, annual rate, term (months), start date, payments made before tracking, extra principal paid. Monthly payment = standard amortization PMT (handle 0% rate). Payments made = prior + count of Debt Payment transactions to that loan. Remaining balance = amortization balance after n payments − extra principal, floor 0. Also % paid, payoff date, total interest over life.
- Budget: monthly budget per expense category; actual = Expense transactions in the selected month; remaining, % used, Over/OK.
- Dashboard: month selector; total assets, liabilities, net worth; card owed and utilization (warn >30%); this month: salary, total income, expenses, debt payments, net cash flow (= income − expenses − debt payments), savings rate, moved to savings; budget vs actual chart.
- Monthly summary: 12 months for a chosen year (salary, income, expenses, debt payments, net cash flow, savings rate) + chart.
- Net worth history: automatic month-end balances per account rebuilt from transactions up to each month-end (NOT stored snapshots); totals; month-over-month change; chart; future months empty. Balances before the first transaction equal opening balances.
- Savings goals: name, target amount, optional target date, optional linked savings account; progress %, remaining, required monthly amount if dated.
- Import: CSV with column mapping + preview; one-time import from the existing Excel tracker (sheets Transactions, Accounts, Loans, Budget).
- Charts: small self-hosted library or hand-built SVG; every chart has a data-table alternative.
- Money: integer centavos or a decimal library. Unit-test every formula with worked examples.

## 4. Customization (Settings page; stored locally; included in exports)
Currency and symbol (default PHP/₱), number and date format, first day of budget period and pay cycles (e.g. 15th/30th), category list (add/edit/archive, per-category budget), account types, dashboard widgets (show/hide/order), light/dark/system theme, accent colour with automatic WCAG AA contrast check. English only.

## 5. Privacy and security
Strict CSP (no inline scripts where possible), no third-party requests, self-hosted fonts/icons, security headers via Cloudflare `_headers`, no cookies, no financial data in localStorage, strict input validation, clear Privacy page stating exactly what is and is not stored. Optional app lock: propose approach via ADR first. Preferred: passphrase encrypts data at rest in IndexedDB; fallback: UI-only lock honestly labelled as casual-access protection. A forgotten passphrase cannot be recovered; say so.

## 6. SEO, GEO, AEO (public pages only)
- Indexable: Home, Features, How it works, Privacy, FAQ, About, 4–6 how-to guides (tracking a loan, credit card balance, building a budget, net worth explained...). Real, original content.
- /app is noindex. Static HTML, excellent Core Web Vitals.
- Technical: one H1/page, semantic landmarks, unique title + meta description, canonical, Open Graph + Twitter cards, sitemap.xml, robots.txt allowing major search and AI crawlers, 404 page, clean URLs, internal linking, RSS for guides.
- JSON-LD (validated): Organization, WebSite, SoftwareApplication (free, privacy-focused), FAQPage, HowTo/Article, BreadcrumbList.
- AEO/GEO: question-style headings with a direct 1–2 sentence answer first; short factual summaries near the top; clear "what is Talaan" statement; consistent entity naming; dated "last updated"; /llms.txt.
- Philippines first (English); make no unsupported claims.

## 7. Design: must NOT look vibe-coded
Follows "How to make your vibe-coded app not look vibe-coded" (creativemindhabits.com).
Identity (use exactly):
- Colour: ultramarine blue #1D3FAE, single brand colour, flat. Ink #12161F, background #F6F7F9, surface #FFFFFF, border #DDE1E8, muted #5B6475. Over-budget/negative #B42318. Warning #B54708. NO green anywhere. Positive/income = brand blue + "+" sign + icon, never colour alone. Derive dark mode; every pair passes WCAG AA.
- Font: IBM Plex Sans, self-hosted subset woff2, headings and body; tabular numerals for all money; a real type scale.
- One hand-made thing: [NEEDS HUMAN]. Until supplied, a clearly marked empty slot component (dashed outline + TODO) on the home hero and About page. NEVER draw, generate or fake one.
- Voice: [NEEDS HUMAN: 2–3 sentences about the app]. Use them where they fit; otherwise plain neutral copy and list every place needing the human's words.
Banned: cream/paper background, serif headlines, dark green/muted accents; tiny uppercase label over every heading; italic coloured second headline line; 01/02/03 numbered steps; icons in soft tinted squares; dark sign-up box at the bottom; purple-blue gradients; emoji as icons; everything centred; single font size/weight; cramped or uniform spacing; AI images; sticky notes, stamps, fake doodles, notebook paper; joke copy; "Submit"/"Error"/"No data found".
Required: Lucide icons (one size/weight); left-aligned body text; grid; deliberate spacing rhythm; designed empty and loading states everywhere; proper forms (visible labels, inline errors, right input types, sensible defaults, undo for deletes); responsive from 360px; keyboard-first data entry on Transactions. After the first pass run a "sameness audit" and let the human decide what to cut.

## 8. Accessibility
WCAG 2.2 AA: full keyboard access, visible focus, labels/roles, accessible tables and charts, prefers-reduced-motion and prefers-color-scheme, never colour-only meaning.

## 9. Quality gates
- Vitest unit tests: at least one per formula in §3.
- Playwright e2e: add account; add each transaction type; loan payment lowers balance; export→import round-trip; encrypted backup round-trip.
- Lighthouse ≥95 (Performance, Accessibility, Best Practices, SEO) on public pages; axe zero violations.
- Test asserting zero network requests to third-party domains.
- Structured data validates; sitemap and robots correct.

## 10. Deliverables
Repo, labelled demo data with one-click clear, README (setup, Cloudflare deploy, Search Console verification, customising, backups), PRIVACY.md, CHANGELOG, short v2 list.

## 11. Out of scope for v1
PWA/offline, bill reminders, multi-device sync, multiple languages.
