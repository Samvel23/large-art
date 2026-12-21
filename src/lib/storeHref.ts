import type { ICatalogItemQuery } from "../types/catalog";

export type TStoreHrefParams = Partial<
  Pick<ICatalogItemQuery, "categoryId" | "search" | "grade" | "publisher" | "inStockOnly" | "sort" | "page">
>;

export const buildStoreHref = ({
  categoryId,
  search,
  grade,
  publisher,
  inStockOnly,
  sort,
  page,
}: TStoreHrefParams): string => {
  const params = new URLSearchParams();
  if (categoryId !== undefined) {
    params.set("category", String(categoryId));
  }
  if (search) {
    params.set("q", search);
  }
  if (grade !== undefined) {
    params.set("grade", String(grade));
  }
  if (publisher) {
    params.set("publisher", publisher);
  }
  if (inStockOnly) {
    params.set("inStock", "1");
  }
  if (sort && sort !== "default") {
    params.set("sort", sort);
  }
  if (page !== undefined && page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return query ? `/store?${query}` : "/store";
};
