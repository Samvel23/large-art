# Store catalog: data rules and query API

Source of truth for how the store reads the shop database. Code: `repositories/catalogRepository.ts`, `services/catalogService.ts`, `services/catalogSearch.ts`, `lib/storeHref.ts`.

## What is sold online

- Items with `Category_id <> 0` (0 = "temp", unsorted) and `Prod_serv <> 'Ծառայություն'` (services such as printing are not sold in the store).
- Only items with a shelf price above 0 are shown (`price.Price > 0` in `STORE_WHERE`): the Trade and Services law (Art. 9.7) requires a price on every item offered, and the owner chose to hide unpriced items rather than show "price on request". This applies everywhere: lists, search index, single item (`/api/items/:id` answers 404), facets and category counts. The store ends with a "Not finding what you need?" note that links to the inquiry form. On the 2026-12-13 dump this hides 2 of 255 items.
- Stock = `SUM(daily_cases.Q_ty)` per item (inputs positive, sales/returns negative). In stock = sum > 0.
- Shelf price = `Price` of the item's latest `Status = 'input'` row in `daily_cases`. Final price = price x (100 - `Discount_percent`) / 100.
- `Dasaran` (grade) mixes school grades 1-12 with internal codes (0, 25, 99) and stray commas ("5,"). Only digits are kept and only 1-12 count as a grade, in SQL (`GRADE_SQL`) and in JS (`toGrade`).

## Query parameters

Used identically by `GET /api/items` and the `/store` page URL.

| Param | Values | Notes |
|---|---|---|
| `category` | int 1..2147483647 | category id |
| `q` | text, max 100 chars | fuzzy, transliterated search (Armenian / Latin / Russian), see below |
| `grade` | int 1..12 | school grade |
| `publisher` | text, max 50 chars | exact `Produced_by` match, case-insensitive |
| `inStock` | `1` or `true` | only items with stock |
| `sort` | `default`, `price_asc`, `price_desc` | see ordering |
| `page` | int 1..500 | 1-based |
| `pageSize` | int 1..60 | API only; the store always uses 16 |

Invalid values return `400 CATALOG_INVALID: ...` from the API; the `/store` page falls back to the unfiltered first page instead of failing.

Everything is a parameterized SQL value or an in-memory comparison; user text never reaches SQL as syntax. Search text is NFKC-normalized, control/format characters (zero-width, bidi) are stripped, whitespace collapsed.

### Ordering

- `default`: in stock first, promo first, then name.
- `price_asc` / `price_desc`: in stock first, then final price, then name.
- With `q` and `sort=default`, relevance decides (name match > author/details > fuzzy), ties broken by stock. With `q` and a price sort, price decides.

### Search

The ~1k-item index is built once per 60 s from `getSearchRows` (names pre-folded to one phonetic Latin key) and filtered in memory by category, grade, publisher and stock before scoring. Only the integer ids of the current page go back to SQL.

## Filter options (facets)

`getStoreFacets()` feeds the store toolbar and is cached for 5 minutes:
- grades: every grade 1-12 that exists, with item counts;
- publishers: only those with at least 3 items, top 12 by count (one-off publishers are noise in a dropdown).

A `publisher` value in the URL that is not in the list is still honored and shown as an extra option, so shared links keep working.

## Not built yet (and why)

| Table | State | Blocker |
|---|---|---|
| `web_categories` | schema only, no rows in the 2026-12-13 dump | nothing links `items` to it; confirm the live data first |
| `translations` | schema only, no rows in the dump | the meaning of `entity_type` is undocumented; wrong guesses would show wrong names |
| discounts / promo | `Discount_percent` and `Is_promo` are all 0 | cards already render them when set |
| item images | 4 of 417 items have `Item_image` | files are served from `public/items/` (`ITEM_IMAGE_BASE_URL=/items`); upload them to the server |

Admin-only tables (accounting, inventory, users) belong to the admin panel, planned last.
