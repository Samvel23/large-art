export interface IStoreHrefParams {
  categoryId?: number;
  search?: string;
  page?: number;
}

export const buildStoreHref = ({ categoryId, search, page }: IStoreHrefParams): string => {
  const params = new URLSearchParams();
  if (categoryId !== undefined) {
    params.set("category", String(categoryId));
  }
  if (search) {
    params.set("q", search);
  }
  if (page !== undefined && page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return query ? `/store?${query}` : "/store";
};
