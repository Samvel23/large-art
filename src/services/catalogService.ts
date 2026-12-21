import { catalogRepository } from "../repositories/catalogRepository";
import {
  CATALOG_SORTS,
  type ICatalogCategory,
  type ICatalogFacets,
  type ICatalogItem,
  type ICatalogItemPage,
  type ICatalogItemQuery,
  type ICatalogSearchEntry,
  type TCatalogSort,
} from "../types/catalog";
import { searchCatalog, toSearchKey, type ISearchMatch } from "./catalogSearch";

const DEFAULT_PAGE_SIZE = 16;
const MAX_PAGE_SIZE = 60;
const MAX_PAGE = 500;
const MAX_ID = 2_147_483_647;
const MAX_SEARCH_LENGTH = 100;
const MAX_GRADE = 12;
const MAX_PUBLISHER_LENGTH = 50;
const MIN_PUBLISHER_ITEMS = 3;
const MAX_PUBLISHER_FACETS = 12;
const SEARCH_INDEX_CACHE_MS = 60 * 1000;
const STORE_FILTERS_CACHE_MS = 5 * 60 * 1000;

// Control and format characters (incl. zero-width and bidi overrides).
const CONTROL_OR_FORMAT_CHAR = /[\p{Cc}\p{Cf}]/u;

const invalid = (message: string): Error => new Error(`CATALOG_INVALID: ${message}`);

const parsePositiveInt = (
  value: string | null,
  name: string,
  max: number,
): number | undefined => {
  if (value === null || value === "") {
    return undefined;
  }
  if (!/^\d{1,10}$/.test(value) || Number(value) < 1 || Number(value) > max) {
    throw invalid(`${name} must be an integer from 1 to ${max}.`);
  }
  return Number(value);
};

// Strip control/format characters (incl. zero-width and bidi overrides), unify Unicode forms
// and collapse whitespace before the text goes anywhere near search or SQL.
const sanitizeText = (value: string): string =>
  value
    .normalize("NFKC")
    .replace(/[\p{Cc}\p{Cf}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const parseText = (value: string | null, name: string, maxLength: number): string | undefined => {
  const clean = value === null ? "" : sanitizeText(value);
  if (clean.length > maxLength) {
    throw invalid(`${name} must be at most ${maxLength} characters.`);
  }
  return clean || undefined;
};

// Publisher values come from the filter dropdown, which shows the raw (trimmed) DB names, so they
// are matched exactly: NFKC would change Armenian letters such as "և" and miss the row.
// Produced_by is varchar(50), counted in characters.
const parsePublisher = (value: string | null): string | undefined => {
  const clean = value?.trim() ?? "";
  if (CONTROL_OR_FORMAT_CHAR.test(clean)) {
    throw invalid("publisher contains invalid characters.");
  }
  if ([...clean].length > MAX_PUBLISHER_LENGTH) {
    throw invalid(`publisher must be at most ${MAX_PUBLISHER_LENGTH} characters.`);
  }
  return clean || undefined;
};

const parseSort = (value: string | null): TCatalogSort => {
  if (value === null || value === "") {
    return "default";
  }
  const sort = CATALOG_SORTS.find((candidate) => candidate === value);
  if (!sort) {
    throw invalid(`sort must be one of ${CATALOG_SORTS.join(", ")}.`);
  }
  return sort;
};

export const parseItemQuery = (params: URLSearchParams): ICatalogItemQuery => {
  const pageSize =
    parsePositiveInt(params.get("pageSize"), "pageSize", MAX_PAGE_SIZE) ?? DEFAULT_PAGE_SIZE;

  return {
    categoryId: parsePositiveInt(params.get("category"), "category", MAX_ID),
    search: parseText(params.get("q"), "q", MAX_SEARCH_LENGTH),
    grade: parsePositiveInt(params.get("grade"), "grade", MAX_GRADE),
    publisher: parsePublisher(params.get("publisher")),
    sort: parseSort(params.get("sort")),
    inStockOnly: params.get("inStock") === "1" || params.get("inStock") === "true",
    page: parsePositiveInt(params.get("page"), "page", MAX_PAGE) ?? 1,
    pageSize,
  };
};

export const parseItemId = (value: string): number => {
  const id = parsePositiveInt(value, "id", MAX_ID);
  if (id === undefined) {
    throw invalid("id is required.");
  }
  return id;
};

export const getCatalogCategories = (): Promise<ICatalogCategory[]> =>
  catalogRepository.getCategories();

// Shares one load for `ttlMs` (concurrent callers reuse the pending promise); a failed load is
// dropped right away so the next call retries.
const cacheFor = <T>(ttlMs: number, load: () => Promise<T>): (() => Promise<T>) => {
  let cache: { value: Promise<T>; expiresAt: number } | undefined;

  return () => {
    if (!cache || cache.expiresAt < Date.now()) {
      const value = load();
      cache = { value, expiresAt: Date.now() + ttlMs };
      value.catch(() => {
        cache = undefined;
      });
    }
    return cache.value;
  };
};

// The store has ~1k items: one cached, pre-folded index makes fuzzy/transliterated search cheap
// and keeps user input out of SQL entirely (only matched integer ids reach the database).
const getSearchIndex = cacheFor(SEARCH_INDEX_CACHE_MS, () =>
  catalogRepository.getSearchRows().then((rows) =>
    rows.map(
      (row): ICatalogSearchEntry => ({
        id: row.id,
        categoryId: row.categoryId,
        inStock: row.inStock,
        grade: row.grade,
        publisher: row.publisher,
        finalPrice: row.finalPrice,
        barcode: row.barcode,
        nameKey: toSearchKey(row.name),
        otherKey: toSearchKey(row.details),
      }),
    ),
  ),
);

const compareByPrice = (direction: 1 | -1) => (a: ISearchMatch, b: ISearchMatch) => {
  const priceA = a.entry.finalPrice;
  const priceB = b.entry.finalPrice;
  // Stock first and unpriced last, mirroring the SQL ORDER BY used when browsing.
  if (a.entry.inStock !== b.entry.inStock) {
    return Number(b.entry.inStock) - Number(a.entry.inStock);
  }
  if ((priceA === null) !== (priceB === null)) {
    return priceA === null ? 1 : -1;
  }
  return direction * ((priceA ?? 0) - (priceB ?? 0)) || a.entry.nameKey.localeCompare(b.entry.nameKey);
};

// "default" keeps the relevance order searchCatalog already produced.
const sortSearchMatches = (matches: ISearchMatch[], sort: TCatalogSort): ISearchMatch[] =>
  sort === "default" ? matches : [...matches].sort(compareByPrice(sort === "price_asc" ? 1 : -1));

export const getCatalogItems = async (query: ICatalogItemQuery): Promise<ICatalogItemPage> => {
  if (!query.search) {
    return catalogRepository.getItems(query);
  }

  const publisher = query.publisher?.toLowerCase();
  const entries = (await getSearchIndex()).filter(
    (entry) =>
      (query.categoryId === undefined || entry.categoryId === query.categoryId) &&
      (query.grade === undefined || entry.grade === query.grade) &&
      (publisher === undefined || entry.publisher?.toLowerCase() === publisher) &&
      (!query.inStockOnly || entry.inStock),
  );
  const matches = sortSearchMatches(searchCatalog(entries, query.search), query.sort);
  const offset = (query.page - 1) * query.pageSize;
  const pageIds = matches.slice(offset, offset + query.pageSize).map((match) => match.entry.id);

  return {
    items: await catalogRepository.getItemsByIds(pageIds),
    total: matches.length,
    page: query.page,
    pageSize: query.pageSize,
  };
};

export const getCatalogItem = (id: number): Promise<ICatalogItem | null> =>
  catalogRepository.getItemById(id);

export const isCatalogValidationError = (error: unknown): error is Error =>
  error instanceof Error && error.message.startsWith("CATALOG_INVALID:");

type TSearchParamsRecord = Record<string, string | string[] | undefined>;

const toUrlSearchParams = (record: TSearchParamsRecord): URLSearchParams => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (first !== undefined) {
      params.set(key, first);
    }
  }
  return params;
};

// Store page: malformed URL params fall back to the unfiltered first page instead of failing.
export const parseStoreQuery = (searchParams: TSearchParamsRecord): ICatalogItemQuery => {
  try {
    return { ...parseItemQuery(toUrlSearchParams(searchParams)), pageSize: DEFAULT_PAGE_SIZE };
  } catch (error) {
    if (!isCatalogValidationError(error)) {
      throw error;
    }
    return { inStockOnly: false, sort: "default", page: 1, pageSize: DEFAULT_PAGE_SIZE };
  }
};

// Categories rarely change. Caching them lets the already-visible filter bar resolve instantly
// on navigation, so only the product grid waits (behind its skeleton) for the database.
export const getStoreCategories: () => Promise<ICatalogCategory[]> = cacheFor(
  STORE_FILTERS_CACHE_MS,
  () =>
    catalogRepository
      .getCategories()
      .then((categories) => categories.filter((category) => category.itemCount > 0)),
);

// Filter options for the toolbar: every grade that exists, and only publishers big enough to be
// a useful filter (one-off publishers would just be noise in the dropdown).
export const getStoreFacets: () => Promise<ICatalogFacets> = cacheFor(STORE_FILTERS_CACHE_MS, () =>
  catalogRepository.getFacets().then((facets) => ({
    grades: facets.grades,
    publishers: facets.publishers
      // A name the URL parser would reject must never be offered.
      .filter(
        (publisher) =>
          publisher.count >= MIN_PUBLISHER_ITEMS &&
          [...publisher.name].length <= MAX_PUBLISHER_LENGTH &&
          !CONTROL_OR_FORMAT_CHAR.test(publisher.name),
      )
      .slice(0, MAX_PUBLISHER_FACETS),
  })),
);
