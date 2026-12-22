"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { buildStoreHref } from "../../../lib/storeHref";
import type { ICatalogItem, ICatalogItemPage, ICatalogItemQuery } from "../../../types/catalog";
import { StateMessage } from "../../molecules/StateMessage/StateMessage";
import { StoreProductCard } from "../../molecules/StoreProductCard/StoreProductCard";
import { StoreProductDialog } from "../../molecules/StoreProductDialog/StoreProductDialog";
import { STORE_CATALOG_ANCHOR } from "../StoreFilters/StoreFilters";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StoreProductList.module.scss";

interface IStoreProductListProps {
  page: ICatalogItemPage;
  query: ICatalogItemQuery;
}

interface IStoreProductListSkeletonProps {
  count: number;
}

// Page links keep the scroll position; bring the catalog top into view only if it is above the fold.
const scrollToCatalog = () => {
  const anchor = document.getElementById(STORE_CATALOG_ANCHOR);
  if (anchor && anchor.getBoundingClientRect().top < 0) {
    anchor.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

export const StoreProductList = ({ page, query }: IStoreProductListProps) => {
  const { t } = useTranslation();
  const [openItem, setOpenItem] = useState<ICatalogItem | null>(null);
  const totalPages = Math.max(1, Math.ceil(page.total / page.pageSize));

  return (
    <div>
      <div className={styles.summary}>
        <p role="status">{t("storeResultCount").replace("{count}", String(page.total))}</p>
        {query.search ? (
          <Link
            href={buildStoreHref({ ...query, search: undefined, page: undefined })}
            prefetch={false}
            scroll={false}
          >
            {t("storeSearchClear")}
          </Link>
        ) : null}
      </div>

      {page.items.length === 0 ? (
        <StateMessage
          tone="empty"
          title={t("storeEmptyTitle")}
          body={t("storeEmptyBody")}
          action={
            <Link href="/store" prefetch={false} scroll={false}>
              {t("storeShowAll")}
            </Link>
          }
        />
      ) : (
        <div className={`${styles.grid} ${styles.enter}`}>
          {page.items.map((item) => (
            <StoreProductCard key={item.id} item={item} onOpen={setOpenItem} />
          ))}
        </div>
      )}

      {totalPages > 1 && page.items.length > 0 ? (
        <nav className={styles.pagination} aria-label={t("storePaginationLabel")}>
          {page.page > 1 ? (
            <Link
              href={buildStoreHref({ ...query, page: page.page - 1 })}
              prefetch={false}
              scroll={false}
              onClick={scrollToCatalog}
              rel="prev"
            >
              <Icon name="arrowLeft" /> {t("storePrevious")}
            </Link>
          ) : (
            <span />
          )}
          <span className={styles.pageInfo}>
            {t("storePageOf")
              .replace("{page}", String(page.page))
              .replace("{total}", String(totalPages))}
          </span>
          {page.page < totalPages ? (
            <Link
              href={buildStoreHref({ ...query, page: page.page + 1 })}
              prefetch={false}
              scroll={false}
              onClick={scrollToCatalog}
              rel="next"
            >
              {t("storeNext")} <Icon name="arrowRight" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}

      <aside className={styles.request} aria-labelledby="store-request-title">
        <h3 id="store-request-title">{t("storeRequestTitle")}</h3>
        <p>{t("storeRequestBody")}</p>
        <Link href="/contacts#inquiry">
          {t("storeRequestAction")} <Icon name="arrowRight" />
        </Link>
      </aside>

      <StoreProductDialog item={openItem} onClose={() => setOpenItem(null)} />
    </div>
  );
};

export const StoreRateLimited = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.summary}>
      <StateMessage
        tone="error"
        title={t("storeRateLimitedTitle")}
        body={t("storeRateLimitedBody")}
      />
    </div>
  );
};

export const StoreCatalogUnavailable = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <div className={styles.summary}>
      <StateMessage
        tone="error"
        title={t("stateErrorTitle")}
        body={t("stateErrorBody")}
        action={
          <button type="button" onClick={() => router.refresh()}>
            {t("stateErrorAction")}
          </button>
        }
      />
    </div>
  );
};

export const StoreProductListSkeleton = ({ count }: IStoreProductListSkeletonProps) => {
  const { t } = useTranslation();

  return (
    <div role="status" aria-busy="true">
      <span className={styles.srOnly}>{t("stateLoading")}</span>
      <div className={styles.summary} aria-hidden="true">
        <span className={`${styles.bar} ${styles.countBar}`} />
      </div>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div className={styles.skeletonCard} key={index}>
            <span className={`${styles.bar} ${styles.skeletonImage}`} />
            <div className={styles.skeletonCopy}>
              <span className={`${styles.bar} ${styles.skeletonTitle}`} />
              <span className={`${styles.bar} ${styles.skeletonLine}`} />
              <span className={`${styles.bar} ${styles.skeletonAction}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
