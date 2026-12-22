# Large-art Studio: security and compliance audit

Phase 1 report, 2026-12-22. Nothing in the code was changed for this report.

**This is not legal advice.** Each legal point links its primary source. Every item marked *Lawyer* needs review by an Armenian lawyer before launch. This report does not say the site is compliant. It lists the problems found and the evidence for each one.

## 0. Scope and method

- Code at commit `8905a20` (branch `main`). The code graph was read first, then each route, service and component in the source.
- Local production build (`npm run build`, `next start` on port 3100) with HTTP requests via curl, plus a Playwright Chromium browser on 390px and 1440px viewports. The local database was offline (Docker not running), so store data paths were checked in the code and by requests that fail before the database is reached.
- `largeart.org` and `test.largeart.org` were not tested.
- Laws were read on arlis.am on 2026-12-22, from the consolidated texts at the `/latest` URLs or from the amending act. The EU texts are linked on eur-lex.
- Severity: **High** means fix before launch. **Medium** means fix before launch, or accept the risk in writing. **Low** means fix soon. **Info** means no action is needed.
- *Who acts*: **Code** is fixable in this repository. **Owner** needs a business fact, a decision or server access. **Lawyer** needs legal interpretation.

## 1. Top risks

| # | Risk | Severity | Who acts |
|---|---|---|---|
| 1 | Inquiry form submissions are accepted, but nobody receives them. They sit in process memory until a restart, while the visitor is told "Your message has been received". | High | Owner + Code |
| 2 | `/api/inquiries` has no rate limit or bot protection, and its in-memory store grows without bound. One client can exhaust the server's memory. Reproduced: 30 of 30 rapid POSTs were accepted. | High | Code |
| 3 | No legally required seller or contract information is shown anywhere: seller name, place of activity, payment terms, returns, complaints. Consumer law Art. 10.2 has required this for all consumer contracts since 2026-07-01. | High | Code + Owner + Lawyer |
| 4 | The "24/7 working hours" stat contradicts the owner's real hours. "40+ partners", "13+ years", "Official partner" and the partner logos have no evidence. Advertising law Art. 7 bans false statistics and false references to endorsements. | High | Owner + Code |
| 5 | The default language is English, and server HTML is always English. The Language law (Art. 4(c)) and the Advertising law (Art. 5) require Armenian, placed first. | Medium | Code + Lawyer |
| 6 | No security headers are set: no CSP, HSTS, frame-ancestors or nosniff. | Medium | Code |
| 7 | The rate limiter's client IP comes from `X-Forwarded-For` and can be spoofed, unless the production proxy appends the real address. Reproduced locally. | Medium | Owner + Code |
| 8 | The contact form collects personal data without the notice required by personal data law Art. 10. The law's default legal basis is consent (Art. 8). | Medium | Code + Lawyer |
| 9 | The Font Awesome icons (CC BY 4.0) in `public/images/studio/*.svg` and in `atoms/Icon` carry no attribution. The 8 partner logos, the storefront photo and the product photos have unknown licences. | Medium | Code + Owner |

## 2. Security

### 2.1 Findings

| ID | Severity | Location | Evidence | Concrete risk | Fix | Who |
|---|---|---|---|---|---|---|
| SEC-1 | High | `src/app/api/inquiries/route.ts:12-14`, `:14-81` | `TODO(backend): add rate limiting...` is still present. No call to `rejectIfRateLimited`. Locally, 30 POSTs gave `30 × 201`. | Spam floods, plus memory exhaustion (see SEC-2 and SEC-3). Once email delivery exists, the studio inbox can be flooded. | Rate limit per client (for example 5 per 10 minutes), plus a global cap that still applies when no client IP is known. Add a honeypot field and an `Origin` / `Sec-Fetch-Site` same-origin check (SEC-6). | Code |
| SEC-2 | High | `src/repositories/mockInquiryRepository.ts:6,9-18` (deleted in Phase 2) | `receivedInquiries` is a module-level array that is only pushed to. Nothing reads it. | (a) Every inquiry is lost on restart, and the visitor still sees `formSuccess` (`en.json:43`). (b) Unbounded memory growth: each JSON body can be up to 64 KB (`route.ts:10`). | Owner decides where inquiries go (email through cPanel SMTP, or a DB table). Until then, the endpoint should not claim success: return 503, or keep a bounded buffer and log a warning. | Owner + Code |
| SEC-3 | Medium | `src/app/api/inquiries/route.ts:9,32,51-58` | Multipart bodies up to 26 MB are read fully into memory with `request.formData()` and `arrayBuffer()`, with no limit on concurrent requests. | A few parallel 26 MB uploads can push the single Passenger process out of memory. | Rate limit first (SEC-1). Cap concurrent multipart requests. Lower the limit if real files are smaller. | Code |
| SEC-4 | Medium | `src/lib/rateLimit.ts:75-93`; Next sets `x-forwarded-for` only when it is missing (`node_modules/next/dist/server/base-server.js:604`, `??=`) | Locally, with no proxy, 130 requests with a rotating fake `X-Forwarded-For` gave `130 × 400`, none limited. The same fake IP gave `120 × 400, 10 × 429`. | If the production proxy does **not** append the real client IP, a client picks its own rate-limit bucket and bypasses the limit. With no header at all, the code fails open (`:95-105`). Whether cPanel Passenger appends the header was **not verified**: live servers were out of scope. | Owner runs the check in §2.3 on staging. Code adds a global cap that applies when no trusted IP exists (SEC-1), and documents the proxy assumption. | Owner + Code |
| SEC-5 | Medium | `next.config.ts:3-15` (no `headers()`); no `src/proxy.ts` | Response from `/` (local): no `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options` or `frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy` or `Permissions-Policy`. It does send `X-Powered-By: Next.js`. | Clickjacking of the forms. No defence in depth against injected script. HTTPS downgrade on a first visit. | Add the headers. CSP: see §2.2 (decision needed). Set `poweredByHeader: false`. HSTS only once HTTPS works on every subdomain in use. | Code |
| SEC-6 | Low | `src/app/api/inquiries/route.ts:15,31` | `multipart/form-data` counts as a CORS "simple request", so any website can auto-submit a hidden form to `/api/inquiries` from a visitor's browser. JSON posts are blocked by preflight. | Spam injected from third-party pages, using visitors' IPs, which defeats per-IP limits. No account exists, so there is no account takeover. | Reject requests whose `Origin` is not the site origin, or whose `Sec-Fetch-Site` is `cross-site`. | Code |
| SEC-7 | Low | `src/services/inquiryService.ts:76` | Consent is enforced on the server only for `topic === "data-matrix-printing"`. | Once a consent checkbox is added to the contact form, the server would not enforce it. | Enforce consent for every topic. | Code |
| SEC-8 | Low | `src/lib/db.ts:14-25`; `db/dump/*.sql` (git-ignored) | The app reads only `items`, `categories` and `daily_cases`. The same database also holds `users` (`login`, `password_hash`, `full_name`, `role`), `suppliers`, `expenses` and accounting tables. The production DB user's privileges are unknown. | Any future injection or code-execution bug would expose staff password hashes and accounting data. | Create a dedicated MariaDB user with `SELECT` on those 3 tables only (inserts on an inquiries table later). | Owner |
| SEC-9 | Low | Deployment (cPanel) | Locally, `/.env`, `/.env.local`, `/.git/config`, `/package.json`, `/server.js` and `/.next/*` all return 404. The build contains 0 `.map` files. No `process.env` values or DB strings appear in `.next/static`. | On cPanel, Passenger serves `<app root>/public` directly, and Apache serves anything under `public_html`. If the app root sits inside `public_html`, `.env` and the source become downloadable. | Keep the app root outside `public_html`. After deploying, check that `/.env` returns 404 on the live host. | Owner |
| SEC-10 | Low | `docker-compose.yml:6-9`, `.env.example:3-4`, commit `54dbb12` | Local development database passwords (the root and app user of the local MariaDB container) are in the repo and its history. They are placeholders for a local container, not production values. `.env.local` uses the same value as `.env.example`, with `DB_HOST` pointing at localhost. | Low. Becomes a risk only if production reuses them. | Make sure production uses different credentials. No history rewrite is needed. | Owner |
| SEC-11 | Low | Future mail integration | No email is sent yet, so there is no header injection today. | When mail is added, user `name` or `email` placed in headers could inject headers (CR/LF). | Use a fixed `From:`. Put the visitor's email only in `Reply-To`, after validation. Strip CR/LF from every header value. | Code (later) |
| SEC-12 | Info | `src/app/layout.tsx:24-37,53` | The only `dangerouslySetInnerHTML` is a constant theme script with no user input. React escapes all DB text. | No XSS found. The inline script needs a CSP nonce or hash (§2.2). | — | — |
| SEC-13 | Info | `src/repositories/catalogRepository.ts:140-305`, `src/services/catalogService.ts:30-110` | Every value is a `?` placeholder. `ORDER BY` comes from a fixed map keyed by a validated enum: `?sort=constructor` returned `400 CATALOG_INVALID`. `multipleStatements` is off (the mysql2 default). LIKE wildcards are escaped. The cost price `Self_price` is never selected. | No SQL injection found. | — | — |
| SEC-14 | Info | API error bodies | 500 errors return generic text (`"Unable to load items."`). 400 errors echo only the validation rule. Stack traces go to the server log only. | No error leakage. | — | — |
| SEC-15 | Info | `next.config.ts:5-13` | `remotePatterns` allows only `https://largeart.org/items/**`. The default `/_next/image` widths and qualities apply. | No open image proxy or SSRF found. | — | — |
| SEC-16 | Info | `npm audit` | 8 findings: 1 critical (`cross-spawn`, Windows-only command injection) and 7 moderate (`minimatch`, `@typescript-eslint/*`). All come through `eslint` and `eslint-config-next` (dev only). `npm audit --omit=dev`: **0 vulnerabilities**. | Not reachable in production: dev dependencies are not in the standalone output, and builds run on macOS or Linux. | Optional `npm audit fix` for dev tools. | Code |

### 2.2 CSP decision needed

Next.js 16 puts inline scripts in every page (the RSC payload `self.__next_f.push`), and this site adds the theme script. A strict CSP therefore needs a per-request nonce. Per the bundled guide `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`, nonces only work with dynamic rendering. Today 7 of the routes are static (`○` in the build output): `/`, `/_not-found`, `/contacts`, `/data-matrix`, `/design-print`, `/photo-video` and `/services`.

- **Option A (recommended): nonce-based.** `src/proxy.ts` sets the CSP with a fresh nonce. Pages render per request. The CSP is `script-src 'self' 'nonce-…' 'strict-dynamic'`, `style-src 'self' 'unsafe-inline'` (React style attributes, `next/font`), `img-src 'self' data:` (the image optimizer serves from self), `font-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`, `form-action 'self'`, `base-uri 'self'` and `object-src 'none'`. Cost: no static HTML cache. The pages are small, so a single Passenger process should cope, but load is not measured.
- **Option B: static pages with `script-src 'self' 'unsafe-inline'`.** Keeps static rendering, but gives almost no XSS protection. It still adds frame-ancestors, form-action and the other directives.
- The experimental SRI mode does not cover the inline RSC scripts.

### 2.3 Proxy IP check for the owner (staging only)

1. Deploy a build with a temporary log line in `getClientIp` that prints the raw `x-forwarded-for` value.
2. From your own computer, run `curl -H "X-Forwarded-For: 203.0.113.9" https://<staging>/api/categories`.
3. Read the Passenger log for the printed header.
   - If it shows `203.0.113.9, <your real IP>`, the proxy appends the address and `TRUSTED_PROXY_HOPS=1` is correct.
   - If it shows only `203.0.113.9`, the header is spoofable and the code needs a different source for the client IP.
   - If it is empty, rate limiting is currently off.
4. Remove the log line.

## 3. Data and cookies

Confirmed in Chromium on every route (`/`, `/store`, `/contacts`, `/data-matrix`, `/services`, `/photo-video`, `/design-print`), after scrolling each page and toggling the theme.

| Item | Type | Purpose | Retention | Recipient | Evidence |
|---|---|---|---|---|---|
| (none) | Cookies | The site sets **no cookies**. | — | — | `context.cookies("http://localhost:3100")` returned `[]`. A `NID` cookie on `.google.com` appeared in the test browser profile, but no request went to Google: every request in the session went to `localhost:3100`. It belongs to the browser profile, not to the site. |
| `large-art-locale` | localStorage | Remembers the chosen UI language. | Until the user clears browser data. | Stays in the browser. | `src/i18n/LocaleProvider.tsx:41,49` |
| `large-art-theme` | localStorage | Remembers the chosen light or dark theme. Set only after the user uses the toggle. | Until cleared. | Stays in the browser. | `src/theme/ThemeProvider.tsx:53`, `src/app/layout.tsx:26` |
| sessionStorage, IndexedDB, service workers | — | None used. | — | — | Browser check: `[]`, `[]`, `0` |
| Third-party requests | Network | **None.** Fonts are self-hosted by `next/font` at build time. Product photos (when present) go through the server's `/_next/image` route, so the browser never contacts largeart.org. | — | — | All browser requests went to `localhost:3100`. |
| Embeds (iframes, maps, video, analytics, pixels) | — | None. | — | — | `iframe` count is 0. No analytics code in `src/`. |
| Outbound links | Links | Instagram, YouTube, Facebook, Behance, Telegram, WhatsApp, Viber, `mailto:`. No data is sent until the visitor clicks. `rel="noopener noreferrer"` is set. | — | The platform the visitor clicks through to. | `src/components/molecules/ContactChannels/ContactChannels.tsx:14-22,31-39` |
| Contact form (`/contacts` and service pages) | Form | `name`, `email`, `phone` (optional), `message`, hidden `topic`. Used to answer the inquiry. | **Today: process memory until restart, then lost** (SEC-2). | **Today: nobody.** | `src/components/organisms/InquiryForm/InquiryForm.tsx:228-247` |
| Data Matrix quote form (`/data-matrix`) | Form | `name`, `company`, `phoneOrEmail`, `codeType`, `valueRange`, `quantity`, `codeSize`, `material`, `files` (.csv/.pdf/.rar/.zip, up to 5 files, 10 MB each, 25 MB total), `comment`, `consent`. The fields are merged into the `message` text. | Metadata stays in memory until restart. File contents are dropped. | Nobody today. | `InquiryForm.tsx:85-102,131-224` |
| Server logs | Logs | `console.error` on API failures logs the error object (DB errors, with no form data). A one-time `console.warn` when no client IP is found. | Set by cPanel/Passenger: **unknown**. | Hosting provider: **unknown**. | `src/app/api/*/route.ts`, `src/lib/rateLimit.ts:86-91` |
| Web server access logs | Logs | Apache/cPanel access logs normally record IP, URL and user agent. | **Unknown** (cPanel setting). | Hosting provider. | Not visible in this repo. Owner to confirm. |
| In-memory rate-limit table | Server memory | The `scope:IP` key and a counter, used against abuse. | 60 s windows, at most 10,000 keys, gone on restart. | Nobody. | `src/lib/rateLimit.ts:6-58` |

**Result:** the site has no non-essential cookies or trackers. Both localStorage keys store a choice the user made (language, theme). **No consent banner is needed.** The cookie page should explain this.

## 4. Law

### 4.1 Legal requirements (Armenia)

| ID | Requirement | Source (primary) | Current state | Gap or fix | Who |
|---|---|---|---|---|---|
| LAW-1 | Before any consumer contract, give "in the easiest possible way": the seller's firm name, place of activity, e-mail and postal address, phone (point 1); payment terms, delivery price and times, withdrawal conditions (2); main characteristics (3); price including all costs (5); return or exchange rights and how to use them (6); warranty, or at least 2 years for defect claims (7); accepted payment methods (10); out-of-court complaint and dispute procedure (14); delivery limits (15); return costs (16); cases with no return right (17). The seller carries the burden of proof (part 3). | Consumer Rights Protection law ՀՕ-197, **Art. 10.2**, added by ՀՕ-178-Ն of 16.04.2026, **in force 01.07.2026** (Art. 14 of the amending act): <https://www.arlis.am/hy/acts/224775>. Base act: <https://www.arlis.am/hy/acts/908> | None of this is on the site. The contacts page has an address, phone and email only (`en.json:29-35`). | Add a seller and store-terms page with every applicable point, using the seller details from §7 and owner answers. | Code + Owner + Lawyer |
| LAW-2 | Distance contracts (contracts made within an organised distance-sales scheme with no simultaneous physical presence, `Art. 1 point 33`): the Art. 10.2 information on a durable medium or the distance medium (24.3(1)); for electronic orders, a payment-obligation button labelled "order with obligation to pay" (24.3(3)); delivery limits shown before ordering (24.3(4)); a phone sale must name the seller and the commercial purpose (24.3(5)); written confirmation by delivery at the latest (24.3(6)); **14-day withdrawal right** (24.4), exceptions (24.9); delivery within 30 days unless agreed otherwise (24.10). | Same act, **Art. 24.1–24.11** (new Chapter II.1): <https://www.arlis.am/hy/acts/224775> | The site has **no checkout**: the store is a catalogue with an "Ask about this item" link. Whether remote orders (phone, messenger, delivery) count as an "organised distance-sales scheme" depends on how the studio actually sells. | Owner answers the remote-sales question (§9). If remote orders exist, the terms page must cover withdrawal, delivery and confirmation. A future checkout must follow 24.3(3). | Owner + Lawyer |
| LAW-3 | When goods are shown for sale, show each item's name, sale price and unit price (unit price exempt where it equals the sale price). Applies to e-commerce platforms too (part 8). Extra service fees, such as delivery, must be shown separately (part 6). | Trade and Services law ՀՕ-134-Ն, **Art. 9.7** (added by ՀՕ-207-Ն of 03.07.2025): <https://www.arlis.am/hy/acts/107199/latest> | Items with no price show no price at all (`StoreProductCard.tsx:34-41`; `docs/STORE_CATALOG.md`: "unpriced items last"). | Owner decision: hide unpriced items from the store, or keep them but not as "for sale" (lawyer to confirm whether "price on request" is allowed). | Owner + Lawyer + Code |
| LAW-4 | For contracts made electronically: the steps to conclude the contract and which action creates the payment obligation; delivery limits; exchange and return rules; site availability and compatibility limits; out-of-court complaint procedure; the buyer can save the contract. | Trade and Services law, **Art. 15.1**: <https://www.arlis.am/hy/acts/107199/latest> | Not applicable while there is no online ordering. | Re-check if a checkout is added. | Lawyer (later) |
| LAW-5 | Processing personal data is lawful with the data subject's consent, unless a law provides otherwise (8(1)). Consent is given in writing, or electronically with an electronic digital signature, or orally "through reliable actions that clearly show consent" (9(7)). Deemed consent for data received under a contract with the subject (9(4)(2)). The controller proves consent (9(8)). | Personal Data Protection law ՀՕ-49-Ն, **Art. 8, 9**: <https://www.arlis.am/hy/acts/98338/latest> | The Data Matrix form has a consent checkbox (`InquiryForm.tsx:216-224`). The contact form has none. Neither form gives the notice. | Add a notice and a consent checkbox to the contact form. Enforce consent on the server for all topics (SEC-7). Lawyer: does a checkbox meet 9(7)'s "reliable actions" test? | Code + Lawyer |
| LAW-6 | Notice when asking for consent: legal basis and purpose, data list, operations, recipients, the controller's name and address, rights to correct, delete or stop processing, how long consent lasts, and how to withdraw it with its consequences. | PD law **Art. 10(2)**; also **18(3)** (explain in writing the consequences of not giving data): <https://www.arlis.am/hy/acts/98338/latest> | No privacy notice exists. | Privacy page plus a short notice at each form. | Code + Lawyer |
| LAW-7 | Children: for a data subject under 16, consent is given by their legal representative. | PD law **Art. 9(9)** | The forms are not aimed at children. Grade-1–12 school products are usually bought by parents. | Notice: "If you are under 16, ask a parent or guardian to send the request." No age gate is proposed (lawyer to confirm). | Code + Lawyer |
| LAW-8 | Cross-border transfer only with consent or when needed for the purpose, and to countries with adequate protection (27(1)-(2)). Otherwise permission from the authority (27(3)). | PD law **Art. 27** | Hosting provider and server country are unknown. Email provider for inquiries is not chosen. | Owner names the hosting and mail providers and their countries. The privacy page lists them. | Owner + Lawyer |
| LAW-9 | Notifying the Personal Data Protection Agency is optional (23(1)), mandatory on the agency's request (23(2)), and mandatory before processing biometric or special-category data (23(3)). | PD law **Art. 23** | No biometric or special-category data is collected. | No mandatory notification found. Lawyer to confirm. | Lawyer |
| LAW-10 | Organisations must produce signs, forms and **all means of advertising** in Armenian, combined with other languages where needed. | Language law ՀՕ-52, **Art. 4(c)**: <https://www.arlis.am/hy/acts/90418/latest> | `LocaleProvider.tsx:38` defaults to `en`. `layout.tsx:47` serves `lang="en"`, and all server HTML is English. Armenian appears only after the visitor switches. | Make Armenian the default locale and the server-rendered language. Lawyer: is a business website an "advertising means" under this article? | Code + Lawyer |
| LAW-11 | Advertising must be lawful, truthful and proper. Its language is literary Armenian. Advertising only in a foreign language is banned. Foreign text must not exceed the Armenian in volume or prominence, and the Armenian goes first. A person's name or image needs their consent. Prices must follow the price-display rules. | Advertising law ՀՕ-55, **Art. 5**: <https://www.arlis.am/en/acts/22834/latest> | As LAW-10. The quote at `en.json:156` has no author. | As LAW-10. Confirm who wrote the quote. | Code + Owner + Lawyer |
| LAW-12 | Advertising that misstates the product, price, delivery, returns, official recognition or awards, untrue statistics (point ժա), or endorsements by legal or natural persons (point ժգ) is banned. Misleading advertising is banned (Art. 21). | Advertising law **Art. 7, 21**: <https://www.arlis.am/en/acts/22834/latest> | "24/7" working hours (`StudioAbout.tsx:19`) contradicts the hours the owner supplied (§7). "40+ partners", "13+ years", "Official partner" (`mockStudioRepository.ts:434`, `en.json:163`) and the partner logos and years have no evidence. | Correct the hours stat now. Keep the other claims only with evidence (§6.3). | Code + Owner |
| LAW-13 | Advertising must not exploit minors' credulity, and must not use images of minors unless the goods are for minors. | Advertising law **Art. 14** | No images of children on the site. School products are described neutrally. | Nothing found. Keep in mind for future product photos. | — |
| LAW-14 | Accessibility: organisations of any legal form ensure accessibility of information and communication "in the manner and under the conditions established by legislation" (16(2)). The requirements are to be developed under 16(4) and 18(6). | Rights of Persons with Disabilities law ՀՕ-194-Ն, **Art. 16, 18**: <https://www.arlis.am/hy/acts/152960/latest> | Adopted implementing requirements for private websites were **not found**. Whether any binding web standard exists is **unverified**. | Treat WCAG 2.2 AA as good practice (§5). Lawyer: are any implementing acts in force? | Lawyer |

### 4.2 EU law (GDPR, ePrivacy)

- GDPR applies to a non-EU controller only when it offers goods or services to people in the EU or monitors their behaviour there: [GDPR Art. 3(2)](https://eur-lex.europa.eu/eli/reg/2016/679/oj). Recital 23 says that mere accessibility of the site, or a language used in the controller's own country, is not enough.
- What this site shows: prices in AMD, an Armenian address and in-store sales. The languages are hy, en and ru (Russian is not an EU-targeting signal). No EU delivery or EU advertising is known, and the site does no tracking.
- **Assessment: GDPR likely does not apply, on current facts.** It would change if the studio ships to the EU, advertises to EU audiences, or adds EU currencies or analytics. Owner to confirm (§9). Lawyer to confirm.
- The ePrivacy rule on storing data in a user's device ([Directive 2002/58/EC Art. 5(3)](https://eur-lex.europa.eu/eli/dir/2002/58/oj)) has an exemption for storage that is strictly necessary for a service the user asked for. The two localStorage preference keys would fall under that exemption even if the Directive applied.

### 4.3 Good practice (not legal requirements found)

- A cookie and storage page explaining that there are no cookies or trackers. No banner.
- A credits and attribution page (fonts, icons, photos).
- WCAG 2.2 AA (§5).
- A "last updated" date and a version on each legal page.
- A security contact (`/.well-known/security.txt`).

## 5. Accessibility (WCAG 2.2 AA spot-check)

Automated DOM checks were run on `/`, `/contacts`, `/data-matrix` and `/store` at 390px and 1440px. This was not a full audit: no screen-reader pass was done. The light-theme contrast values come from `docs/DESIGN_SYSTEM.md` §2 and were not re-measured.

| ID | WCAG | Severity | Location | Finding | Fix |
|---|---|---|---|---|---|
| A11Y-1 | 2.2.2 Pause, Stop, Hide (A) | Medium | `StudioPartners.module.scss:24-33`, `MarqueeBand.module.scss:43` | The partner marquee and crossing tapes move continuously (55-70 s loops). The partner marquee pauses only on hover, or on focus-within, but its items are not focusable. Touch and keyboard users cannot pause it. The reduced-motion setting is an OS preference, not an on-page control. | Add a visible pause/play button (Icon atom, `aria-pressed`). |
| A11Y-2 | 3.1.1 Language of Page (A) | Low | `layout.tsx:47`, `LocaleProvider.tsx:48` | The `lang` attribute is updated on the client and matches the content after hydration. The server HTML is always `en`. | Comes with LAW-10 (Armenian default). |
| A11Y-3 | 2.4.1 Bypass Blocks (A) | Low | `SiteHeader` | No skip link. One `<main>` landmark exists, which is a sufficient technique. | Add a "Skip to content" link (good practice). |
| A11Y-4 | 2.5.8 Target Size (AA) | Info | Nav links (19px tall), card "Service details" links (15px), consent checkbox (18x18) | Under 24px, but they appear to pass the spacing exception. The checkbox label enlarges the click area. | Manual check during Phase 2. |
| A11Y-5 | 1.1.1, 1.3.1, 4.1.2 | Pass (spot) | All checked routes | Every `img` has `alt`. Every field has a label. Every button and link has a name. No duplicate ids. One `h1` per page. No horizontal scroll at 390px. | — |

## 6. Copyright and trademarks

### 6.1 Assets

| Asset | Source | Licence | Attribution duty | Evidence | Status |
|---|---|---|---|---|---|
| `public/images/studio/*.svg` (22 files) | Generated by `scripts/generate-studio-art.mjs` from Font Awesome 6 Free icons via `react-icons/fa6`, modified (offset second colour, shapes) | Font Awesome Free icons: **CC BY 4.0** (per `node_modules/react-icons/LICENSE`) | **Yes.** Credit, licence link, and a note that the icons were changed. The generated SVGs contain no comment (`books.svg` starts with `<svg ...><rect ...>`). | Script line 10 `import * as fa from "react-icons/fa6"` | **Missing attribution.** Fix: a credit in the SVG files (via the script) and a credits page. |
| UI icons (`atoms/Icon`) | `react-icons/fa6` (Font Awesome 6 Free) | CC BY 4.0. Brand icons (Instagram, WhatsApp...) are also trademarks of their owners. | Yes (credits page). | `src/components/atoms/Icon/Icon.tsx` | Missing attribution. Linking to your own profiles with brand icons is customary (low risk). |
| Noto Sans, Noto Sans Armenian | Google Fonts via `next/font`, self-hosted at build | SIL OFL 1.1 | The OFL notice should go with redistributed fonts. Serving them is arguably redistribution. | `src/app/layout.tsx:3,12-22` | Add an OFL notice on the credits page (good practice). |
| `public/images/partners/*` (8 logos: emark, Yerevan City, Viridian, Rozelita-Eltaroz, Velvet, YereVibe, Murzilka, Sparapet) | Comment: "Taken from largeart.org (2026-12)" | **Unknown.** These are the partners' trademarks. | Permission from each partner, or at least proof of the relationship. Showing a logo implies an endorsement (LAW-12). | `mockStudioRepository.ts:432-446`; added in commit `b37c40b` | **Unknown.** Owner: written permission or proof per partner. |
| `public/images/storefront.jpg` (828x488) | Unknown. No EXIF author or camera data. | **Unknown** | Depends on the author. | Added in `b37c40b` | **Unknown.** Owner: who took it? A photo copied from a map service or a directory would need a licence. |
| `public/la_logo.png` (2000x2000) | Presumably the studio's own logo | Owner's | — | Added in `e4c2531` | Owner to confirm who designed it and that the rights were transferred. |
| `public/datam.png` | The studio's Data Matrix code | Owner's | — | README | Owner to confirm. |
| Product photos (`/items/*`, 4 of 417 items) and book covers | `ITEM_IMAGE_BASE_URL`, not in the repo | **Unknown.** Covers are the publishers' and designers' works. | Depends on the source. | `docs/STORE_CATALOG.md` "item images" | **Unknown.** Owner: own photos, or supplied by publishers or distributors with permission? |
| Site copy carried over from largeart.org (service descriptions, partner years, contacts) | largeart.org | Presumably the owner's | — | `mockStudioRepository.ts`, `ContactChannels.tsx:13` | Owner to confirm that whoever wrote the old site (staff or an agency) assigned the rights. |
| npm production dependencies (87 non-dev entries in `package-lock.json`) | npm | MIT (51), Apache-2.0 (17), ISC (2), BSD-3-Clause (1), 0BSD (1), CC-BY-4.0 (`caniuse-lite`, build data), LGPL-3.0-or-later (`@img/sharp-libvips-*`, used by the image optimizer) | MIT, Apache and BSD notices for distributed code. LGPL obligations start when you distribute the binary, and serving pages from your own server is not distribution. | `package-lock.json` | No action for hosting your own server. Lawyer only if builds are given to third parties. |

### 6.2 Trademark notes

- "Murzilka" (`murzilka.webp`) appears to be the name of a children's magazine brand. Showing its logo as a "partner" needs proof of a distribution or partnership agreement. *Owner.*
- "Large-art Studio" is your brand. Whether it is a registered trademark is unknown (not required).

### 6.3 Factual claims needing proof

| Claim | Location | Problem | Action |
|---|---|---|---|
| "24/7" working hours | `src/components/organisms/StudioAbout/StudioAbout.tsx:19`, `en.json:161` | Contradicts the hours the owner supplied (Mo–Fr 09:30–23:00, Sa–Su 11:00–18:00). | **Remove or replace** with real hours. *Code (on approval).* |
| "13+" years of experience | `StudioAbout.tsx:16` | No founding date on record. A partner years value of 13 (Rozelita-Eltaroz) suggests it is plausible. | Owner: founding year or IE registration date. |
| "40+" partners | `StudioAbout.tsx:17` | Only 8 logos are shown. | Owner: client or partner list as evidence, or lower the number. |
| "4" employees | `StudioAbout.tsx:18` | Factual. | Owner: confirm. |
| "Official partner" (emark) | `mockStudioRepository.ts:434`, `en.json:163` | Implies a formal status. | Owner: agreement or certificate. |
| Partner years (13, 7, 4, 1...) | `mockStudioRepository.ts:435-446` | "As published on largeart.org". Must stay current. | Owner: confirm each one. |
| Quote "We keep growing and expanding..." | `en.json:156` | No author. If a partner said it, their consent and attribution are needed (Advertising law Art. 5). | Owner: who said it? |
| "We ... scan a sample before printing the full order" | `en.json:59` | A service promise. | Owner: confirm this is always done. |

## 7. Seller details received from the owner (2026-12-22, screenshots)

| Field | Value as supplied | Note |
|---|---|---|
| Organisation | ԱՁ Դեմիրխանյան Գոռ Արմանի (individual entrepreneur) | The Latin and Cyrillic forms to display are **not supplied**. They will not be invented. |
| ՀՎՀՀ (taxpayer ID) | supplied, **not repeated here** (owner: do not publish) | Art. 10.2 does not list a tax ID. Owner to confirm whether to publish it. |
| Tax code (Հարկային կոդ) | supplied, not repeated here | Not needed on the site. |
| Director (Տնօրեն) | empty | Usual for an individual entrepreneur. |
| Registration address | supplied, **not repeated here** | It looks like a residential address. Art. 10.2(1) asks for the *place of activity*, e-mail, postal address and phone, so publishing the registration address may not be needed. *Lawyer.* |
| Place of activity | Yerevan, Margaryan 15, 31 | The site currently says "15 Margaryan Street". What "31" means (unit, office) is to be confirmed. |
| Payment methods | Payment by credit cards, Cash payment, Cashless payment, QR code payment | Which card schemes and QR service, and whether these apply in store only or also remotely, is to be confirmed. |
| Hours | Mo–Fr 09:30–23:00, lunch break 19:00–21:30; Sa–Su 11:00–18:00 | A 2.5-hour evening break is unusual. To be confirmed before publishing. |

## 8. Phase 2 changes as proposed (approved 2026-12-22; outcome in §10)

1. **SEC-1, 2, 3, 6, 7:** inquiry rate limit plus a global cap, honeypot, same-origin check, bounded storage, consent enforced for all topics, a multipart concurrency cap, and the chosen delivery channel. Tests: `node:test` scripts with no new dependencies, sending the same requests as in this report.
2. **SEC-5:** security headers and the chosen CSP option. `poweredByHeader: false`. Verified in the browser with no CSP console errors.
3. **LAW-1, 3, 5, 6, 7, 8:** new pages for seller details and store terms (payment, delivery, returns, withdrawal, warranty, complaints), privacy, cookies and storage, and credits. Footer links to all of them. A privacy notice and consent checkbox on the contact form. Every text in hy, en and ru with identical keys, marked "needs review by an Armenian lawyer". Visible TODOs for missing facts.
4. **LAW-10, 11:** Armenian as the default and server-rendered language.
5. **LAW-12:** replace the "24/7" stat. Keep or remove the other claims according to the evidence the owner provides.
6. **Copyright:** a Font Awesome CC BY credit in the generated SVGs and on the credits page. OFL notice. Copyright line with the seller name.
7. **A11Y-1, 3:** marquee pause button and skip link.
8. No cookie banner (§3).

## 9. Owner answers (2026-12-22)

| Question | Answer | Effect on the site |
|---|---|---|
| Seller name in en/ru | Keep the Armenian registered name in every language | `ԱՁ Դեմիրխանյան Գոռ Արմանի` with `lang="hy"`; only the labels are translated |
| Publish the TIN (ՀՎՀՀ) | No | Not shown anywhere |
| Publish the registration address | No | Not shown. *Lawyer:* which state registration details Art. 10 needs on the page |
| Place of activity | "Margaryan 15", without "31" | Unchanged address on `/contacts` and `/legal` |
| Hours | Confirmed (Mo–Fr 09:30–23:00, break 19:00–21:30; Sa–Su 11:00–18:00) | About section and `/legal` |
| Remote orders / delivery | None; the site takes no orders or payments | `/legal` says purchases happen in the store; no distance-contract terms page (LAW-2, LAW-4 do not apply on these facts) |
| Payment methods | Card, cash, cashless, QR; no detail, customers call or write | About section and `/legal` |
| Returns and exchange | Say nothing on the site | No returns text. *Lawyer:* Art. 23 (14-day exchange/return of non-food goods) still applies in store by law |
| Complaints procedure | Only if required | Not added: Art. 10.1/10.2(14) tie it to out-of-court schemes or e-contract platforms. Contact details are shown. *Lawyer to confirm* |
| Unpriced items | Hide them; add a "can't find it? contact us" note | Done in SQL (2 of 255 items on the dump) |
| EU shipping or advertising | No | GDPR likely N/A (§4.2) |
| Where inquiries go | Email to info@largeart.org, kept until deleted (nodemailer + cPanel SMTP) | `smtpInquiryRepository`; the form note says so |
| Who sees the data | The owner and the developer; the owner hosts the site | Not published on the site; hosting provider and country still unknown |
| Privacy contact | info@largeart.org | Shown as the general contact |
| Evidence for claims | Owner's own facts, not to be published | Claims kept (13+, 40+, 4, partner years, Official partner); "24/7" replaced by "7 days a week" |
| Assets | All owned by the studio | Copyright line; partner logos noted as their owners' trademarks |
| Default language | Armenian | Server HTML `lang="hy"` and Armenian text first |
| CSP | Option A, nonce-based | `src/proxy.ts`; every page renders per request |
| Read-only DB user (SEC-8) | Declined ("the db is well written") | **Accepted risk**: a SQL-injection bug would expose `users` and accounting tables. All queries are parameterised today (SEC-13) |
| Proxy check (§2.3), app outside `public_html` (SEC-9) | Not answered | Still owner actions |

## 10. Phase 2 status

| Item | Status | Evidence |
|---|---|---|
| SEC-1 rate limit | Fixed: 5 per client per 10 min, 50 global per 10 min | `tests/security.test.mjs` (6th request 429; rotating spoofed XFF still 429; flood from 60 addresses and an anonymous request hit the global cap) |
| SEC-2 inquiries lost | Fixed: emailed via SMTP; 503 when SMTP is not configured | Tests: mail reaches the sink; server without SMTP answers 503 |
| SEC-3 upload memory | Fixed: at most 2 multipart uploads at a time (503 + `Retry-After` beyond), size limits unchanged | `route.ts` (`MAX_CONCURRENT_UPLOADS`) |
| SEC-4 spoofed XFF | Mitigated in code (rightmost trusted hop, global cap); owner must still run §2.3 on staging | Tests |
| SEC-5 headers | Fixed: nonce CSP, HSTS, nosniff, XFO, Referrer-Policy, Permissions-Policy, COOP/CORP, no `X-Powered-By` | Tests; browser sweep with 0 CSP violations |
| SEC-6 cross-site posts | Fixed: `Sec-Fetch-Site` / `Origin` check, 403 | Tests (Origin, Sec-Fetch-Site, `Origin: null`) |
| SEC-7 consent | Fixed: required for every topic | Test: no consent gives 400 |
| SEC-8 DB user | Accepted risk (owner) | §9 |
| SEC-9, SEC-10 | Owner deployment checks | — |
| SEC-11 header injection | Fixed: fixed From/To, visitor email only in Reply-To after validation, CR/LF and control characters stripped from the subject and file names | Test: injected `Bcc:` does not reach the mail headers |
| Honeypot | Added (`website` field) | Test: 201 and no mail |
| LAW-1, 3 seller info and prices | `/legal` (seller section), About hours and payment; unpriced items hidden | Browser sweep |
| LAW-5, 6, 7, 8 personal data | Consent checkbox and a short privacy note on both forms (purpose, recipient mailbox, retention, under-16 rule). No public privacy page and no "on request" line (owner decision, 2026-12-22). **Lawyer:** Art. 10 lists what the notice must contain when consent is asked; check whether the short form note is enough | Browser sweep |
| LAW-10, 11 language | Armenian default and server language | Test: `<html lang="hy">` |
| LAW-12 claims | "24/7" replaced | About section |
| Copyright | Copyright line with the seller name; `/credits`; FA attribution in all 21 generated SVGs | `git diff public/images/studio` shows only the comment |
| A11Y-1, 2, 3 | Pause buttons on both marquees; server `lang`; skip link | Browser sweep |
| Cookies | No cookies; 2 localStorage keys, written only when the visitor changes a setting; no banner; `/legal` explains | Browser: 0 cookies, empty storage on a first visit |

| Privacy page | Owner: no public privacy page; one "Legal notice" page with owner details and cookies only | `/privacy`, `/seller`, `/cookies` merged into `/legal` |

All legal page texts are drafts awaiting review by an Armenian lawyer. At the owner's request (2026-12-22) the pages show no draft note and no TODO box; the open question on registration details (consumer law Art. 10) is tracked here only.

## 11. Flood and input security check (2026-12-22, local only)

| Area | Result | Change |
|---|---|---|
| SQL injection | 392 fuzz requests (quotes, `UNION`, `SLEEP`, stacked queries, overlong, Unicode, `__proto__`) on every catalog parameter and `/api/items/:id`: only 200/400/404, no DB error text, no delay (slowest 76 ms), never a full listing. Every value is a `?` placeholder; `ORDER BY` comes from an allow-list. | Regression test in `tests/security.test.mjs` |
| Input validation | Integers: regex + range. Text: NFKC, control/format characters stripped, length caps (q 100, publisher 50). Sort: allow-list. Inquiries: type and length checks, consent, honeypot. | — |
| Per-address floods | API 120/min, store renders 240/min, inquiries 5/10 min per address. | **New:** every page 600/min per address (`src/proxy.ts`) |
| Unknown client address | Was fail-open: no limit at all when the proxy hides the client IP. | **Fixed:** such requests share one bucket per scope at 10x the per-address limit (test) |
| Database overload | Pool of 5 with an unlimited wait queue. | **Fixed:** `queueLimit: 100`, `connectTimeout: 10 s`; excess fails fast with "catalog unavailable" |
| Cost per request | Worst 100-character search 2 ms; 400 parallel searches 193 ms; 300 home renders ~3 ms each; other pages stayed at 4 ms during the flood. | — |
| Oversized requests | Claimed 10 MB body: 413 before reading. Chunked body without length: 411. 20 KB URL or header: 431. Uploads: 2 at a time. | — |
| Image optimizer | Only configured widths and quality 75; other sites, `127.0.0.1:3306` and path traversal refused. | — |
| Distributed floods (many real IPs), slow-connection attacks, bandwidth floods | Cannot be stopped inside one Node process: 400 requests from 400 addresses were all served. | **Owner:** put the site behind a CDN/WAF with DDoS protection (for example Cloudflare's free plan) or ask the host what it provides; keep Apache/Passenger connection timeouts |
