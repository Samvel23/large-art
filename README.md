# Large Art-Studio

A bilingual-ready Next.js studio website built with the App Router, TypeScript,
Atomic Design components, and SCSS Modules.

## Run locally

```bash
npm run dev
```

## Structure

- `src/app/` contains the home page and Photo/Video, Design/Print, Store,
  Data Matrix printing, Services, and Contacts routes.
- `src/components/` groups UI by Atomic Design level. Each component keeps its
  styles in a colocated SCSS Module.
- `src/i18n/` contains the English, Armenian, and Russian dictionaries and
  locale provider.
- `src/theme/` contains the dark/light theme provider. The saved theme is
  applied before the page paints and can also follow the system preference
  until the visitor chooses a theme.
- `src/repositories/` and `src/services/` isolate studio content and inquiry
  submissions behind typed boundaries.
- `/data-matrix` is a localized, ad-focused Data Matrix printing landing page.
  It uses the studio's scannable `public/datam.png` code; print specifications
  should be confirmed with the customer before production.

The current inquiry adapter is in-memory demo storage. Replace it with a
database-backed implementation before using the contact form in production.
SCSS must not use `rem` or `em` units, and TSX must not use inline styles.
