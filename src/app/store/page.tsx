import { headers } from "next/headers";
import { Suspense } from "react";
import {
  StoreFilters,
  StoreFiltersSkeleton,
} from "../../components/organisms/StoreFilters/StoreFilters";
import {
  StoreProductList,
  StoreProductListSkeleton,
  StoreCatalogUnavailable,
  StoreRateLimited,
} from "../../components/organisms/StoreProductList/StoreProductList";
import { StudioExperience } from "../../components/templates/StudioExperience/StudioExperience";
import { checkClientRateLimit } from "../../lib/rateLimit";
import {
  getCatalogItems,
  getStoreCategories,
  getStoreFacets,
  parseStoreQuery,
} from "../../services/catalogService";
import { getStudioPageData } from "../../services/studioService";
import type {
  ICatalogCategory,
  ICatalogFacets,
  ICatalogItemPage,
  ICatalogItemQuery,
} from "../../types/catalog";

interface IStoreSectionProps {
  query: ICatalogItemQuery;
}

// Database failures stay inside the catalog: the hero, header and footer keep rendering.
const StoreFiltersSection = async ({ query }: IStoreSectionProps) => {
  let categories: ICatalogCategory[] = [];
  let facets: ICatalogFacets = { grades: [], publishers: [] };
  try {
    [categories, facets] = await Promise.all([getStoreCategories(), getStoreFacets()]);
  } catch (error) {
    console.error("Unable to load store filters.", error);
  }

  return <StoreFilters categories={categories} facets={facets} query={query} />;
};

// Live search fires a request per typing pause; 240/min per IP is far above human use.
const STORE_RENDER_LIMIT = 240;
const STORE_RENDER_WINDOW_MS = 60 * 1000;

const StoreProductsSection = async ({ query }: IStoreSectionProps) => {
  const requestHeaders = await headers();
  if (checkClientRateLimit(requestHeaders, "store", STORE_RENDER_LIMIT, STORE_RENDER_WINDOW_MS).limited) {
    return <StoreRateLimited />;
  }

  let page: ICatalogItemPage;
  try {
    page = await getCatalogItems(query);
  } catch (error) {
    console.error("Unable to load store items.", error);
    return <StoreCatalogUnavailable />;
  }

  return <StoreProductList page={page} query={query} />;
};

const StorePage = async ({ searchParams }: PageProps<"/store">) => {
  const query = parseStoreQuery(await searchParams);
  const data = await getStudioPageData("store");
  // A new key per filter/page remounts the boundary, so the product skeleton shows on every navigation.
  const productsKey = [
    query.categoryId ?? "all",
    query.search ?? "",
    query.grade ?? "",
    query.publisher ?? "",
    query.inStockOnly ? "stock" : "",
    query.sort,
    query.page,
  ].join("|");

  return (
    <StudioExperience
      route="store"
      data={data}
      catalog={
        <>
          <Suspense fallback={<StoreFiltersSkeleton />}>
            <StoreFiltersSection query={query} />
          </Suspense>
          <Suspense key={productsKey} fallback={<StoreProductListSkeleton count={query.pageSize} />}>
            <StoreProductsSection query={query} />
          </Suspense>
        </>
      }
    />
  );
};

export default StorePage;
