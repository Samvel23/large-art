# Large Art-Studio design system & template

Source of truth for UI work. Extracted from the existing code; follow it instead of inventing ad-hoc styles.

## 1. Architecture

```
src/app/            routes (async server pages), globals.scss, loading.tsx, error.tsx, api/
src/components/     atoms → molecules → organisms → templates (one folder per component:
                    Name.tsx + Name.module.scss)
src/services/       data layer (server: studioService, dataMatrixService, inquiryService;
                    browser: inquiryClientService)
src/repositories/   I*Repository implementations: catalog (MariaDB), smtpInquiry (email), mock* (placeholder studio data)
src/types/          shared interfaces/types
src/i18n/           LocaleProvider + dictionaries en/hy/ru (every user-facing string)
src/styles/         _variables.scss (raw palette, $page-gutter, $product-font) and _mixins.scss
                    (visually-hidden, skeleton-bar, section-heading/-title), @use-d by modules;
                    CSS custom properties live in globals.scss
```

Rules
- Interfaces start with `I` (`IStudioItem`), type aliases with `T` (`TLocale`).
- Components never call `fetch`, repositories or build request payloads. Pages call a service; client components call `*ClientService`. Real backend hooks are marked `TODO(backend)`.
- All copy goes through `t(key)` with entries in all three dictionaries. Localized content data uses `TLocalizedText`.
- Styling: SCSS modules, colors only via CSS variables (never hex in components). No emoji anywhere (code, copy, dictionaries); icons come from `atoms/Icon`.

## 2. Tokens

Colors (dark default, `[data-theme="light"]` overrides; defined in `globals.scss`)

| Token | Dark | Light | Use |
|---|---|---|---|
| `--color-paper` | #2b2d31 | #f5f6f7 | page background |
| `--color-surface` | #1e1f22 | #fff | cards, forms |
| `--color-raised` | #232428 | #f0f1f3 | image placeholders |
| `--color-ink` / `--color-muted` | #e2e8f0 / #b5bac1 | #1e1f22 / #4e5058 | text / secondary text |
| `--color-border` | #3f4147 | #e3e5e8 | decorative 1px outlines (cards, header/footer rules) |
| `--color-field-border` | #757a84 | #80848c | borders of interactive controls: inputs, selects, textareas, category chips (3:1+ against their backgrounds; `--color-border` is too faint for controls) |
| `--color-yellow` | #fbbc04 | same | primary accent, buttons, badges |
| `--color-orange` / `--color-blue` | #f57c00 / #79bdf2 | #f57c00 / #b7dcf6 | hero & card color blocks |
| `--color-link` | yellow | #855f00 | links, focus ring, field focus |
| `--color-accent-text` | #1e1f22 | #1e1f22 | text on yellow/orange |
| `--color-success` / `--color-danger` | #82db90 / #ff8b79 | #1d6b32 / #b3261e | status text, error accents |

Theme
- Dark is the default. `[data-theme="light"]` on `<html>` overrides the tokens; the inline script in `app/layout.tsx` sets it before paint from `localStorage["large-art-theme"]`, else `prefers-color-scheme`.
- `ThemeProvider` / `useTheme` / `ThemeToggle` (a `role="switch"`) are the only way to change it.
- Contrast (WCAG): all text tokens are 4.5:1+ in both themes (muted on surface 8.4 dark / 8.0 light; light link `#855f00` 5.8 on white). Yellow is never used as text or a thin line on light surfaces (1.7:1): use `--color-link`, which is yellow in dark and `#855f00` in light. Yellow stays for fills with `--color-accent-text` on top (9.65:1).
- Photo overlays (`StudioLanding`) and the Data Matrix scan backdrop (`.pillars`, must stay white to be scannable) are intentionally theme-independent.

Typography: Noto Sans (latin, cyrillic) + Noto Sans Armenian (`hy` overrides in `globals.scss`). Body 18px (16px ≤1024px). Headings weight 800–900 with negative tracking (hero −5px…−2px, h3 −0.3px). Small UI text 10–13px, weight 700–900. Hy headings use their own clamp sizes; do not apply large negative tracking beyond −1px.

Spacing & layout rhythm
- Page gutter: `vars.$page-gutter` = `max(24px, calc((100vw - 1440px) / 2))`; 16px at ≤700px.
- Section padding: 55–70px top, 85–90px bottom (40/56px mobile). Hero min-height 360px.
- Grid gap 18px; card padding 19px; form gap 16–17px; form padding `clamp(23px, 4vw, 42px)`.
- Breakpoints: 1024 (body size), 950 (products 4→2 cols), 700 (single column, mobile paddings), 600 (hy heading sizes).
- Radius: studio pages are square (0). Data Matrix landing uses 8–16px (rounded). Do not mix within a page.

### Brand and localization
- Brand name is always **"Large-art Studio"** (Latin script, all locales). Never translate or transliterate it; eyebrows may uppercase it via CSS.
- Armenian: the store is « գրախանութ » (never « ցուցասրահ »); sentence ends with `։` (U+0589), never `:`; keep a word joiner (U+2060) between a hero-title word and its trailing comma so the comma cannot wrap alone; headings use `font-size` sized so "Տպագրություն" fits one line (see `globals.scss`, `html[lang="hy"]`).
- Store eyebrows/labels in sentence case in dictionaries; CSS applies `text-transform` where the design wants caps.
- Labels use sentence case in all locales ("Code type", not "Code Type"); units get a non-breaking space style (`10 MB`, `10 МБ`).
- Subtitles must add information; do not repeat the headline.

### Mobile (≤700px) decluttering
Hidden on mobile: the logo panel in the studio CTA block, footer tagline, footer brand back-to-top link. Cards drop badges; stacks are single column.

## 3. Component patterns

- Hero: full-bleed color block (orange on inner pages), eyebrow chip, `h1`, subtitle ≤560px, optional action button on paper background.
- Section heading: 22px/800 title over a 1px bottom border (`mixins.section-heading` + `mixins.section-title`), optional link on the right.
- `StudioItemCard`: one neutral style everywhere (surface fill, 1px border, image aspect 1.1 / product 0.95, optional price badge on paper, title, description, text action with an `arrowRight` icon). No per-card color variants and no 01/02 numbering (content is not a sequence). Color is reserved for hero blocks (orange on inner pages, yellow chips/buttons) so cards never compete with them.
- No eyebrow chips/pills, uppercase kicker labels, "01 /" numbering or decorative watermarks: a heading says what the section is. Numbering is only for real sequences.
- Store filters: category chips + search (`StoreFilters`), then `StoreRefinements` (grade, publisher, sort selects and an in-stock checkbox). Native `<select>`s (best on phones), 44px controls, `--color-field-border`. Changes navigate with `router.replace(..., { scroll: false })` so the page does not jump; a "Reset filters" link appears only when a refinement is active. Behavior and parameters: `docs/STORE_CATALOG.md`.
- Home sections, in order: hero (`/images/storefront.jpg`, primary "Browse our services" plus an outlined "Contacts" button), service pillars, `StudioAbout` (lead text, quote, 4 stat tiles, then `StudioFacts`: opening hours and payment methods), `StudioPartners` (logos from `mockStudioRepository.getPartners()`), `StudioIntro`. The hero button colors are fixed white because the button always sits on the dark photo overlay.
- Partner logos live in `public/images/partners/` and always sit on a white tile, because they are drawn for white backgrounds. Partner years use `Intl.PluralRules` keys (`partnerYearsOne/Few/Many/Other`) so Russian gets год / года / лет.
- Contact channels (`ContactChannels`): 48px square icon links (Instagram, YouTube, Facebook, Behance, Telegram, WhatsApp, Viber, email). Every icon-only link has an `aria-label`.
- Motion (`src/lib/motion.ts`): `useReveal` marks an element `data-reveal="pending"` while it waits below the fold and `"shown"` when it scrolls in; `useScrollProgress` writes `--progress` (0 to 1) while the element is on screen; `pointerTilt` writes `--tilt-x/--tilt-y` for mouse and pen only. CSS must treat a missing attribute or variable as the final state, so content is never hidden without JS or with reduced motion. Animate `translate`, `rotate`, `scale` and `opacity` (never layout properties) so effects compose with `transform` and stay smooth on phones.
- Where motion is used: hero intro sequence and scroll parallax, primary button shine, `MarqueeBand` crossing tapes, 3D entrance and cursor tilt on service cards, About word-by-word reveal, stat count-up and tile pop, partners marquee (pauses on hover, focus or its pause button, becomes a swipe row under reduced motion), StudioIntro logo roll, staggered store cards, and the `ScrollProgress` bar.
- Motion budget: entrances travel at most 40px and take at most 800ms; tilts stay under 5deg; loops run 55s or slower. Motion must never change layout: animate only transforms and opacity, and keep `overflow: clip` on `.page` so nothing can add a sideways scroll. Text that slides inside a mask (hero title lines) needs padding for accents and descenders in all three locales.
- Images: everything the site shows is served from `public/`. Studio items use simple flat illustrations in `public/images/studio/*.svg` (brand-colour background, a few shapes, one Font Awesome icon with an offset second colour), generated by `node scripts/generate-studio-art.mjs`; edit the list in that script to add or change one. Each file carries a Font Awesome CC BY 4.0 attribution comment (the licence requires credit and a note that the icon was changed); `/credits` says the same. Partner logos live in `public/images/partners/`, the hero photo is `public/images/storefront.jpg`, and only store product photos load from largeart.org.
- Reduced motion: `globals.scss` cuts every transition and animation to its end state; the hooks skip their work. Check new effects with reduced motion turned on.
- Section `h2` sizes: global `html[lang="hy"] h2` enlarges headings. Small section and label headings need a more specific selector (see `StudioAbout`, `ContactDetails`) to keep their size in Armenian.
- Contact values (`CopyableValue`): click copies to clipboard and a small "Copied" tooltip appears above the value (`role="status"`, 1.6s); no alerts.
- Buttons: yellow fill, ink text, 12px/900, min-height 48px (44px minimum touch target in StateMessage actions). Hover: slight brightness; disabled: opacity .7 + `cursor: wait`.
- Form fields: label 11px muted above, 1px border, paper fill, 13px text; Data Matrix variant 8px radius, 48px min-height.
- Icons: never emoji or text glyphs (arrows, sun/moon, close mark). They render as color emoji on iOS/Android and differ per font. Use the `atoms/Icon` wrapper over Font Awesome 6 (`react-icons/fa6`): `<Icon name="arrowRight" />`. Names include `arrowUp`, `arrowDown`, `arrowLeft`, `arrowRight`, `close`, `sun`, `moon`, `pause`, `play` (full list in `Icon.tsx`). Add a new one by importing it in `Icon.tsx`. Icons are decorative (`aria-hidden`), 1em, `currentColor`; every icon has an adjacent text label or an `aria-label` on its button. Size an icon through `font-size` on its parent (`svg { font-size: 12px; }`).
- Header/footer/theme/locale controls: see `organisms/SiteHeader`, `SiteFooter`, `molecules/ThemeToggle`, `LanguageSwitcher`.
- Default language is Armenian, also in the server HTML (`<html lang="hy">`). A saved choice is read through `useSyncExternalStore` and reported only when no streamed Suspense section is pending (React markers `<!--$?-->`/`<!--$~-->`) and the browser is idle, so streamed sections hydrate in the language the server sent (otherwise React error 418 on `/store`). `load` is not a usable signal: it can fire before the last section arrives. The language is saved only when the visitor picks one.
- Skip link: `SiteHeader` starts with a "Skip to content" link to `#main`; every page template renders `<main id="main" tabIndex={-1}>` (`StudioExperience`, `DataMatrixLanding`, `SitePage`).
- Moving content (WCAG 2.2.2): anything that moves on its own for more than 5 s gets a `MotionToggle` (pause/play, 44px, `aria-pressed`, hidden under reduced motion). Used by the partner marquee and `MarqueeBand`.
- Legal pages (`/legal` "Legal notice": seller details, hours and payment, how buying works, browser storage; `/credits`): `SitePage` template + `LegalDocument` organism. There is no public privacy page (owner decision): the short notice sits next to each consent checkbox. Content is a list of sections of dictionary keys in `LegalDocument.tsx`; every page shows a last-updated date. No draft or TODO banners on the page (owner decision): open legal questions live in `docs/COMPLIANCE_AUDIT.md`. Footer links to both sit in `SiteFooter` (`.legal`), visible on mobile too. Owner facts (registered name, hours, payment methods) live in `lib/sellerInfo.ts`; the page labels him "Owner"; the registered name `ԱՁ Դեմիրխանյան Գոռ Արմանի` is shown in Armenian in every locale, wrapped in `lang="hy"`. Do not publish the TIN or the registration address (owner decision).
- Inquiry forms: every variant shows a short privacy note (purpose, where the message goes, retention, under-16 rule) with a link to `/legal`, a required consent checkbox, and a hidden honeypot field `website`.
- Prices: `lib/formatPrice.ts` uses fixed group separators, never `Intl.NumberFormat`, because Node and browsers disagree on `hy-AM` and a mismatch breaks hydration.
- Security headers: static ones (HSTS, nosniff, frame, referrer, permissions, COOP/CORP) in `next.config.ts`; the page CSP with a per-request nonce in `src/proxy.ts`. Inline `<script>` needs `nonce` from `headers().get("x-nonce")`; inline `style` attributes are allowed (`style-src-attr`), `<style>` elements are not. Pages therefore render per request. No third-party origins: adding one (fonts, maps, analytics) means changing the CSP and the cookie and privacy pages.

## 4. UI states

| State | Component | Behavior |
|---|---|---|
| Loading (route) | `app/loading.tsx` → `PageSkeleton` | shimmer skeleton of hero + 3 cards, visually-hidden “Loading” label, `aria-busy`; shimmer off under reduced motion |
| Error (route) | `app/error.tsx` → `StateMessage tone="error"` | red left rule, `role="alert"`, “Try again” (`reset`) + Contact link |
| Empty list | `StudioPageContent` → `StateMessage tone="empty"` | explains and offers Contact action |
| Form sending/success/error | `InquiryForm` | submit disabled + “Sending…”; success `role="status"` in `--color-success`; error `role="alert"` in `--color-danger` |
| Focus | global | 2px `--color-link` outline on links/buttons; fields get border + outline on `:focus-visible` |
| Motion | global | transitions ≤450ms; reduced-motion disables them; spinner slows |

Copy rules for states: say what happened and what to do next, sentence case, no apologies; same verb in action and result.

## 5. Backend touchpoints (all `TODO(backend)`)

| Concern | File | Replace with |
|---|---|---|
| Studio items | `repositories/mockStudioRepository.ts` | CMS/DB query implementing `IStudioRepository` |
| Data Matrix content | `repositories/mockDataMatrixRepository.ts` | CMS/DB query implementing `IDataMatrixRepository` |
| Inquiry delivery | `repositories/smtpInquiryRepository.ts` (done: email to `INQUIRY_TO` via SMTP) | optional copy in a DB table, if the owner wants one |
| Page data / caching | `services/studioService.ts` | swap repository, add revalidation |
| Inquiry endpoint | `app/api/inquiries/route.ts` (done: same-origin check, per-client and global rate limits, honeypot, upload concurrency cap) | captcha only if spam gets through |
| Client submission | `services/inquiryClientService.ts` | real API base URL / headers |
