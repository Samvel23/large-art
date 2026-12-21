"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { getStoreCategoryLabelKey } from "../../../i18n/storeCategories";
import { buildStoreHref, type TStoreHrefParams } from "../../../lib/storeHref";
import type { ICatalogCategory, ICatalogFacets, ICatalogItemQuery } from "../../../types/catalog";
import { StoreRefinements } from "../StoreRefinements/StoreRefinements";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StoreFilters.module.scss";

interface IStoreFiltersProps {
  categories: ICatalogCategory[];
  facets: ICatalogFacets;
  query: ICatalogItemQuery;
}

export const STORE_CATALOG_ANCHOR = "store-catalog";

const SEARCH_DEBOUNCE_MS = 350;
const MAX_SEARCH_LENGTH = 100;
const skeletonChipWidths = [52, 72, 132, 64, 150];

export const StoreFilters = ({ categories, facets, query }: IStoreFiltersProps) => {
  const { categoryId, search } = query;
  const { t } = useTranslation();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const categoriesRef = useRef<HTMLElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The filters last asked for. It runs ahead of `query` while a navigation is in flight, so a
  // search and a refinement made close together never undo each other.
  const latestQueryRef = useRef<TStoreHrefParams>(query);

  useEffect(() => {
    latestQueryRef.current = query;
  }, [query]);

  // Uncontrolled input: typing never re-renders it, so results arriving mid-typing cannot
  // overwrite what the user is writing. Outside changes (e.g. "Show all") sync when not focused.
  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) {
      input.value = search ?? "";
    }
  }, [search]);

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  // Keep the active category visible in the horizontally scrolling tab row on phones.
  useEffect(() => {
    const row = categoriesRef.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && active && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: active.offsetLeft - row.offsetLeft - 16, behavior: "smooth" });
    }
  }, [categoryId]);

  // A timer from the previous render would navigate back to the old category.
  const cancelPendingSearch = () => clearTimeout(debounceRef.current);

  const normalizeSearch = (value: string) =>
    value.replace(/\s+/g, " ").trim().slice(0, MAX_SEARCH_LENGTH) || undefined;

  // Every change starts again from the first page.
  const navigateStore = (changes: TStoreHrefParams) => {
    clearTimeout(debounceRef.current);
    latestQueryRef.current = { ...latestQueryRef.current, ...changes, page: undefined };
    router.replace(buildStoreHref(latestQueryRef.current), { scroll: false });
  };

  // A refinement also takes along text typed but not yet searched, instead of dropping it.
  const navigateRefinement = (changes: TStoreHrefParams) =>
    navigateStore({ ...changes, search: normalizeSearch(inputRef.current?.value ?? "") });

  const applySearch = (value: string) => {
    clearTimeout(debounceRef.current);
    const next = normalizeSearch(value);
    if (next === latestQueryRef.current.search) {
      return;
    }
    navigateStore({ search: next });
  };

  const scheduleSearch = (value: string) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => applySearch(value), SEARCH_DEBOUNCE_MS);
  };

  const clearSearch = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.focus();
    }
    applySearch("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applySearch(inputRef.current?.value ?? "");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && event.currentTarget.value) {
      event.preventDefault();
      clearSearch();
    }
  };

  return (
    <>
      <div className={styles.toolbar} id={STORE_CATALOG_ANCHOR}>
        <nav className={styles.categories} aria-label={t("storeCategoriesLabel")} ref={categoriesRef}>
          <Link
            href={buildStoreHref({ ...query, categoryId: undefined, page: undefined })}
            prefetch={false}
            scroll={false}
            onClick={cancelPendingSearch}
            aria-current={categoryId === undefined ? "page" : undefined}
          >
            {t("storeAllCategories")}
          </Link>
          {categories.map((category) => {
            const labelKey = getStoreCategoryLabelKey(category.id);
            return (
              <Link
                key={category.id}
                href={buildStoreHref({ ...query, categoryId: category.id, page: undefined })}
                prefetch={false}
                scroll={false}
                onClick={cancelPendingSearch}
                aria-current={categoryId === category.id ? "page" : undefined}
              >
                {labelKey ? t(labelKey) : category.name}
              </Link>
            );
          })}
        </nav>
        <form action="/store" className={styles.search} role="search" onSubmit={handleSubmit}>
          {categoryId !== undefined ? (
            <input type="hidden" name="category" value={categoryId} />
          ) : null}
          {query.grade !== undefined ? <input type="hidden" name="grade" value={query.grade} /> : null}
          {query.publisher ? <input type="hidden" name="publisher" value={query.publisher} /> : null}
          {query.inStockOnly ? <input type="hidden" name="inStock" value="1" /> : null}
          {query.sort !== "default" ? <input type="hidden" name="sort" value={query.sort} /> : null}
          <label htmlFor="store-search">{t("storeSearchLabel")}</label>
          <div className={styles.searchRow}>
            <div className={styles.field}>
              <input
                ref={inputRef}
                id="store-search"
                name="q"
                type="search"
                defaultValue={search}
                placeholder={t("storeSearchPlaceholder")}
                maxLength={MAX_SEARCH_LENGTH}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                onChange={(event) => scheduleSearch(event.currentTarget.value)}
                onKeyDown={handleKeyDown}
              />
              <button
                type="button"
                className={styles.clear}
                onClick={clearSearch}
                aria-label={t("storeSearchClear")}
                title={t("storeSearchClear")}
              >
                <Icon name="close" />
              </button>
            </div>
            <button type="submit" className={styles.submit}>
              {t("storeSearchSubmit")}
            </button>
          </div>
        </form>
      </div>
      <StoreRefinements query={query} facets={facets} onNavigate={navigateRefinement} />
    </>
  );
};

export const StoreFiltersSkeleton = () => (
  <div className={styles.toolbar} aria-hidden="true">
    <div className={styles.categories}>
      {skeletonChipWidths.map((width) => (
        <span key={width} className={`${styles.bar} ${styles.chip}`} style={{ width }} />
      ))}
    </div>
    <div className={styles.search}>
      <span className={`${styles.bar} ${styles.label}`} />
      <span className={`${styles.bar} ${styles.fieldBar}`} />
    </div>
  </div>
);
