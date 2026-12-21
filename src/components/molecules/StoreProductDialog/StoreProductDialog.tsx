import Link from "next/link";
import { useEffect, useRef, type MouseEvent } from "react";
import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import { getStoreCategoryLabelKey } from "../../../i18n/storeCategories";
import { formatPrice } from "../../../lib/formatPrice";
import type { ICatalogItem } from "../../../types/catalog";
import { ProductImage } from "../ProductImage/ProductImage";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StoreProductDialog.module.scss";

interface IStoreProductDialogProps {
  item: ICatalogItem | null;
  onClose: () => void;
}

interface IDetailRow {
  label: TTranslationKey;
  value: string | null;
  armenian?: boolean;
}

export const StoreProductDialog = ({ item, onClose }: IStoreProductDialogProps) => {
  const { locale, t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (item && !dialog.open) {
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  // A click on the dialog element itself (not its content) is a click on the backdrop.
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const categoryKey = item ? getStoreCategoryLabelKey(item.categoryId) : undefined;
  const rows: IDetailRow[] = item
    ? [
        { label: "storeDetailCategory", value: categoryKey ? t(categoryKey) : null },
        { label: "storeDetailGrade", value: item.grade },
        { label: "storeDetailType", value: item.description, armenian: true },
        { label: "storeDetailVariant", value: item.variant, armenian: true },
        { label: "storeDetailAuthor", value: item.author, armenian: true },
        { label: "storeDetailPublisher", value: item.publisher, armenian: true },
        { label: "storeDetailYear", value: item.year },
        { label: "storeDetailBarcode", value: item.barcode },
      ]
    : [];
  const hasDiscount = item?.price != null && item.discountPercent > 0;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="store-product-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      {item ? (
        <div className={styles.panel}>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label={t("storeClose")}
            title={t("storeClose")}
          >
            <Icon name="close" />
          </button>
          <div className={styles.media}>
            <ProductImage
              key={item.id}
              src={item.imageUrl}
              alt={item.name}
              sizes="(max-width: 700px) 92vw, 440px"
            />
          </div>
          <div className={styles.info}>
            <h2 id="store-product-title" className={styles.title} lang="hy">
              {item.name}
            </h2>
            <div className={styles.priceRow}>
              {item.finalPrice !== null ? (
                <p className={styles.price}>
                  {hasDiscount && item.price !== null ? (
                    <s>{formatPrice(item.price, locale)}</s>
                  ) : null}
                  {formatPrice(item.finalPrice, locale)}
                </p>
              ) : null}
              <p className={item.inStock ? styles.inStock : styles.outOfStock}>
                {t(item.inStock ? "storeInStock" : "storeOutOfStock")}
              </p>
            </div>
            <dl className={styles.details}>
              {rows
                .filter((row) => row.value)
                .map((row) => (
                  <div key={row.label}>
                    <dt>{t(row.label)}</dt>
                    <dd lang={row.armenian ? "hy" : undefined}>{row.value}</dd>
                  </div>
                ))}
            </dl>
            <Link className={styles.ask} href="/contacts#inquiry">
              {t("storeAskAboutItem")} <Icon name="arrowRight" />
            </Link>
          </div>
        </div>
      ) : null}
    </dialog>
  );
};
