export interface ICatalogCategory {
  id: number;
  name: string;
  rank: number;
  itemCount: number;
}

export interface ICatalogItem {
  id: number;
  barcode: string;
  name: string;
  grade: string | null;
  description: string | null;
  variant: string | null;
  author: string | null;
  publisher: string | null;
  year: string | null;
  categoryId: number;
  imageUrl: string | null;
  price: number | null;
  discountPercent: number;
  finalPrice: number | null;
  isPromo: boolean;
  inStock: boolean;
}

export const CATALOG_SORTS = ["default", "price_asc", "price_desc"] as const;
export type TCatalogSort = (typeof CATALOG_SORTS)[number];

export interface ICatalogItemQuery {
  categoryId?: number;
  search?: string;
  grade?: number;
  publisher?: string;
  inStockOnly: boolean;
  sort: TCatalogSort;
  page: number;
  pageSize: number;
}

export interface ICatalogGradeFacet {
  grade: number;
  count: number;
}

export interface ICatalogPublisherFacet {
  name: string;
  count: number;
}

export interface ICatalogFacets {
  grades: ICatalogGradeFacet[];
  publishers: ICatalogPublisherFacet[];
}

export interface ICatalogItemPage {
  items: ICatalogItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ICatalogSearchRow {
  id: number;
  categoryId: number;
  inStock: boolean;
  grade: number | null;
  publisher: string | null;
  finalPrice: number | null;
  barcode: string;
  name: string;
  details: string;
}

export interface ICatalogSearchEntry {
  id: number;
  categoryId: number;
  inStock: boolean;
  grade: number | null;
  publisher: string | null;
  finalPrice: number | null;
  barcode: string;
  nameKey: string;
  otherKey: string;
}

export interface ICatalogRepository {
  getCategories: () => Promise<ICatalogCategory[]>;
  getItems: (query: ICatalogItemQuery) => Promise<ICatalogItemPage>;
  getItemById: (id: number) => Promise<ICatalogItem | null>;
  getItemsByIds: (ids: number[]) => Promise<ICatalogItem[]>;
  getSearchRows: () => Promise<ICatalogSearchRow[]>;
  getFacets: () => Promise<ICatalogFacets>;
}
