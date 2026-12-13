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

export interface ICatalogItemQuery {
  categoryId?: number;
  search?: string;
  inStockOnly: boolean;
  page: number;
  pageSize: number;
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
  barcode: string;
  name: string;
  details: string;
}

export interface ICatalogSearchEntry {
  id: number;
  categoryId: number;
  inStock: boolean;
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
}
