"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import { buildStoreHref, type TStoreHrefParams } from "../../../lib/storeHref";
import {
  CATALOG_SORTS,
  type ICatalogFacets,
  type ICatalogItemQuery,
  type TCatalogSort,
} from "../../../types/catalog";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StoreRefinements.module.scss";

interface IStoreRefinementsProps {
  query: ICatalogItemQuery;
  facets: ICatalogFacets;
  /** Navigates with these changes; owned by StoreFilters so search and refinements share one state. */
  onNavigate: (changes: TStoreHrefParams) => void;
}

const sortLabelKeys: Record<TCatalogSort, TTranslationKey> = {
  default: "storeSortDefault",
  price_asc: "storeSortPriceAsc",
  price_desc: "storeSortPriceDesc",
};

const isSort = (value: string): value is TCatalogSort =>
  CATALOG_SORTS.some((sort) => sort === value);

// The grade select's value: "" stands for "All grades".
const toGradeValue = (grade: number | undefined): string => (grade === undefined ? "" : String(grade));

export const StoreRefinements = ({ query, facets, onNavigate }: IStoreRefinementsProps) => {
  const { t } = useTranslation();
  const [grade, setGrade] = useState(toGradeValue(query.grade));
  const [publisher, setPublisher] = useState(query.publisher ?? "");
  const [sort, setSort] = useState<TCatalogSort>(query.sort);
  const [inStockOnly, setInStockOnly] = useState(query.inStockOnly);

  // Local state keeps a control from snapping back while the navigation is in flight; when the
  // URL changes underneath it (back/forward, reset link) the state is re-synced during render.
  const signature = `${query.grade ?? ""}|${query.publisher ?? ""}|${query.sort}|${query.inStockOnly}`;
  const [syncedSignature, setSyncedSignature] = useState(signature);
  if (signature !== syncedSignature) {
    setSyncedSignature(signature);
    setGrade(toGradeValue(query.grade));
    setPublisher(query.publisher ?? "");
    setSort(query.sort);
    setInStockOnly(query.inStockOnly);
  }

  const handleGrade = (event: ChangeEvent<HTMLSelectElement>) => {
    setGrade(event.target.value);
    onNavigate({ grade: event.target.value ? Number(event.target.value) : undefined });
  };

  const handlePublisher = (event: ChangeEvent<HTMLSelectElement>) => {
    setPublisher(event.target.value);
    onNavigate({ publisher: event.target.value || undefined });
  };

  const handleSort = (event: ChangeEvent<HTMLSelectElement>) => {
    const next = isSort(event.target.value) ? event.target.value : "default";
    setSort(next);
    onNavigate({ sort: next });
  };

  const handleInStock = (event: ChangeEvent<HTMLInputElement>) => {
    setInStockOnly(event.target.checked);
    onNavigate({ inStockOnly: event.target.checked });
  };

  const isRefined =
    query.grade !== undefined || Boolean(query.publisher) || query.inStockOnly || query.sort !== "default";
  const publisherNames = facets.publishers.map((item) => item.name);
  const hasCurrentPublisher = !query.publisher || publisherNames.includes(query.publisher);
  const hasGrades = facets.grades.length > 0;
  const hasPublishers = facets.publishers.length > 0;

  return (
    <div className={styles.refinements} role="group" aria-label={t("storeRefineLabel")}>
      {hasGrades ? (
        <div className={styles.control}>
          <label htmlFor="store-grade">{t("storeFilterGrade")}</label>
          <div className={styles.selectWrap}>
            <select id="store-grade" value={grade} onChange={handleGrade}>
              <option value="">{t("storeFilterGradeAll")}</option>
              {facets.grades.map((item) => (
                <option key={item.grade} value={item.grade}>
                  {t("storeFilterGradeOption").replace("{grade}", String(item.grade))} ({item.count})
                </option>
              ))}
            </select>
            <Icon name="chevronDown" />
          </div>
        </div>
      ) : null}
      {hasPublishers ? (
        <div className={styles.control}>
          <label htmlFor="store-publisher">{t("storeFilterPublisher")}</label>
          <div className={styles.selectWrap}>
            <select id="store-publisher" value={publisher} onChange={handlePublisher} lang="hy">
              <option value="">{t("storeFilterPublisherAll")}</option>
              {hasCurrentPublisher ? null : <option value={query.publisher}>{query.publisher}</option>}
              {facets.publishers.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name} ({item.count})
                </option>
              ))}
            </select>
            <Icon name="chevronDown" />
          </div>
        </div>
      ) : null}
      <div className={styles.control}>
        <label htmlFor="store-sort">{t("storeFilterSort")}</label>
        <div className={styles.selectWrap}>
          <select id="store-sort" value={sort} onChange={handleSort}>
            {CATALOG_SORTS.map((option) => (
              <option key={option} value={option}>
                {t(sortLabelKeys[option])}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" />
        </div>
      </div>
      <label className={styles.checkbox}>
        <input type="checkbox" checked={inStockOnly} onChange={handleInStock} />
        <span>{t("storeFilterInStock")}</span>
      </label>
      {isRefined ? (
        <Link
          className={styles.reset}
          href={buildStoreHref({ categoryId: query.categoryId, search: query.search })}
          prefetch={false}
          scroll={false}
        >
          {t("storeFilterReset")}
        </Link>
      ) : null}
    </div>
  );
};
