"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { getStoreCategoryLabelKey } from "../../../i18n/storeCategories";
import { buildStoreHref } from "../../../lib/storeHref";
import type { ICatalogCategory } from "../../../types/catalog";
import styles from "./StoreFilters.module.scss";

interface IStoreFiltersProps {
  categories: ICatalogCategory[];
  categoryId?: number;
  search?: string;
}

export const STORE_CATALOG_ANCHOR = "store-catalog";

const SEARCH_DEBOUNCE_MS = 350;
const MAX_SEARCH_LENGTH = 100;
const skeletonChipWidths = [52, 72, 132, 64, 150];

export const StoreFilters = ({ categories, categoryId, search }: IStoreFiltersProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const categoriesRef = useRef<HTMLElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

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

  const applySearch = (value: string) => {
    clearTimeout(debounceRef.current);
    const next = value.replace(/\s+/g, " ").trim().slice(0, MAX_SEARCH_LENGTH);
    if (next === (search ?? "")) {
      return;
    }
    router.replace(buildStoreHref({ categoryId, search: next || undefined }), { scroll: false });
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
    <div className={styles.toolbar} id={STORE_CATALOG_ANCHOR}>
      <nav className={styles.categories} aria-label={t("storeCategoriesLabel")} ref={categoriesRef}>
        <Link
          href={buildStoreHref({ search })}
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
              href={buildStoreHref({ categoryId: category.id, search })}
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
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <button type="submit" className={styles.submit}>
            {t("storeSearchSubmit")}
          </button>
        </div>
      </form>
    </div>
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
