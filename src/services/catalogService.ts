import { catalogRepository } from "../repositories/catalogRepository";
import type {
  ICatalogCategory,
  ICatalogItem,
  ICatalogItemPage,
  ICatalogItemQuery,
  ICatalogSearchEntry,
} from "../types/catalog";
import { searchCatalog, toSearchKey } from "./catalogSearch";

const DEFAULT_PAGE_SIZE = 16;
const MAX_PAGE_SIZE = 60;
const MAX_PAGE = 500;
const MAX_ID = 2_147_483_647;
const MAX_SEARCH_LENGTH = 100;
const SEARCH_INDEX_CACHE_MS = 60 * 1000;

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
const sanitizeSearch = (value: string | null): string | undefined => {
  if (value === null) {
    return undefined;
  }
  const clean = value
    .normalize("NFKC")
    .replace(/[\p{Cc}\p{Cf}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length > MAX_SEARCH_LENGTH) {
    throw invalid(`q must be at most ${MAX_SEARCH_LENGTH} characters.`);
  }
  return clean || undefined;
};

export const parseItemQuery = (params: URLSearchParams): ICatalogItemQuery => {
  const pageSize =
    parsePositiveInt(params.get("pageSize"), "pageSize", MAX_PAGE_SIZE) ?? DEFAULT_PAGE_SIZE;

  return {
    categoryId: parsePositiveInt(params.get("category"), "category", MAX_ID),
    search: sanitizeSearch(params.get("q")),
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

let searchIndexCache: { value: Promise<ICatalogSearchEntry[]>; expiresAt: number } | undefined;

// The store has ~1k items: one cached, pre-folded index makes fuzzy/transliterated search cheap
// and keeps user input out of SQL entirely (only matched integer ids reach the database).
const getSearchIndex = (): Promise<ICatalogSearchEntry[]> => {
  if (!searchIndexCache || searchIndexCache.expiresAt < Date.now()) {
    const value = catalogRepository.getSearchRows().then((rows) =>
      rows.map((row) => ({
        id: row.id,
        categoryId: row.categoryId,
        inStock: row.inStock,
        barcode: row.barcode,
        nameKey: toSearchKey(row.name),
        otherKey: toSearchKey(row.details),
      })),
    );
    searchIndexCache = { value, expiresAt: Date.now() + SEARCH_INDEX_CACHE_MS };
    value.catch(() => {
      searchIndexCache = undefined;
    });
  }
  return searchIndexCache.value;
};

export const getCatalogItems = async (query: ICatalogItemQuery): Promise<ICatalogItemPage> => {
  if (!query.search) {
    return catalogRepository.getItems(query);
  }

  const entries = (await getSearchIndex()).filter(
    (entry) =>
      (query.categoryId === undefined || entry.categoryId === query.categoryId) &&
      (!query.inStockOnly || entry.inStock),
  );
  const matches = searchCatalog(entries, query.search);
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
    return { inStockOnly: false, page: 1, pageSize: DEFAULT_PAGE_SIZE };
  }
};

const CATEGORY_CACHE_MS = 5 * 60 * 1000;
let categoryCache: { value: Promise<ICatalogCategory[]>; expiresAt: number } | undefined;

// Categories rarely change. Caching them lets the already-visible filter bar resolve instantly
// on navigation, so only the product grid waits (behind its skeleton) for the database.
export const getStoreCategories = (): Promise<ICatalogCategory[]> => {
  if (!categoryCache || categoryCache.expiresAt < Date.now()) {
    const value = catalogRepository
      .getCategories()
      .then((categories) => categories.filter((category) => category.itemCount > 0));
    categoryCache = { value, expiresAt: Date.now() + CATEGORY_CACHE_MS };
    value.catch(() => {
      categoryCache = undefined;
    });
  }
  return categoryCache.value;
};
