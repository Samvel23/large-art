# Large Art-Studio design system & template

Source of truth for UI work. Extracted from the existing code; follow it instead of inventing ad-hoc styles.

## 1. Architecture

```
src/app/            routes (async server pages), globals.scss, loading.tsx, error.tsx, api/
src/components/     atoms → molecules → organisms → templates (one folder per component:
                    Name.tsx + Name.module.scss)
src/services/       data layer (server: studioService, dataMatrixService, inquiryService;
                    browser: inquiryClientService)
src/repositories/   mock* repositories behind I*Repository contracts (placeholder data)
src/types/          shared interfaces/types
src/i18n/           LocaleProvider + dictionaries en/hy/ru (every user-facing string)
src/styles/         _variables.scss (raw palette); CSS custom properties live in globals.scss
```

Rules
- Interfaces start with `I` (`IStudioItem`), type aliases with `T` (`TLocale`).
- Components never call `fetch`, repositories or build request payloads. Pages call a service; client components call `*ClientService`. Real backend hooks are marked `TODO(backend)`.
- All copy goes through `t(key)` with entries in all three dictionaries. Localized content data uses `TLocalizedText`.
- Styling: SCSS modules, colors only via CSS variables (never hex in components).

## 2. Tokens

Colors (dark default, `[data-theme="light"]` overrides; defined in `globals.scss`)

| Token | Dark | Light | Use |
|---|---|---|---|
| `--color-paper` | #2b2d31 | #f5f6f7 | page background |
| `--color-surface` | #1e1f22 | #fff | cards, forms |
| `--color-raised` | #232428 | #f0f1f3 | image placeholders |
| `--color-ink` / `--color-muted` | #e2e8f0 / #b5bac1 | #1e1f22 / #4e5058 | text / secondary text |
| `--color-border` | #3f4147 | #e3e5e8 | 1px outlines |
| `--color-yellow` | #fbbc04 | same | primary accent, buttons, badges |
| `--color-orange` / `--color-blue` | #f57c00 / #79bdf2 | #f57c00 / #b7dcf6 | hero & card color blocks |
| `--color-link` | yellow | #855f00 | links, focus ring, field focus |
| `--color-accent-text` | #1e1f22 | #1e1f22 | text on yellow/orange |
| `--color-success` / `--color-danger` | #82db90 / #ff8b79 | #1d6b32 / #b3261e | status text, error accents |

Typography: Noto Sans (latin, cyrillic) + Noto Sans Armenian (`hy` overrides in `globals.scss`). Body 18px (16px ≤1024px). Headings weight 800–900 with negative tracking (hero −5px…−2px, h3 −0.3px). Small UI text 10–13px, weight 700–900. Hy headings use their own clamp sizes; do not apply large negative tracking beyond −1px.

Spacing & layout rhythm
- Page gutter: `max(24px, calc((100vw - 1440px) / 2))`; 16px at ≤700px.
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
- Section heading: 15px uppercase title over a 1px bottom border, link on the right.
- `StudioItemCard`: one neutral style everywhere (surface fill, 1px border, image aspect 1.1 / product 0.95, optional price badge on paper, title, description, text action with ↗). No per-card color variants and no 01/02 numbering (content is not a sequence). Color is reserved for hero blocks (orange on inner pages, yellow chips/buttons) so cards never compete with them.
- No eyebrow chips/pills, uppercase kicker labels, "01 /" numbering or decorative watermarks: a heading says what the section is. Numbering is only for real sequences.
- Contact values (`CopyableValue`): click copies to clipboard and a small "Copied" tooltip appears above the value (`role="status"`, 1.6s); no alerts.
- Buttons: yellow fill, ink text, 12px/900, min-height 48px (44px minimum touch target in StateMessage actions). Hover: slight brightness; disabled: opacity .7 + `cursor: wait`.
- Form fields: label 11px muted above, 1px border, paper fill, 13px text; Data Matrix variant 8px radius, 48px min-height.
- Header/footer/theme/locale controls: see `organisms/SiteHeader`, `SiteFooter`, `molecules/ThemeToggle`, `LanguageSwitcher`.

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
| Inquiry persistence | `repositories/mockInquiryRepository.ts` | DB insert + attachment storage + notification |
| Page data / caching | `services/studioService.ts` | swap repository, add revalidation |
| Inquiry endpoint | `app/api/inquiries/route.ts` | rate limiting, bot protection, auth |
| Client submission | `services/inquiryClientService.ts` | real API base URL / headers |
