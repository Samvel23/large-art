import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { formatPrice } from "../../../lib/formatPrice";
import type { ICatalogItem } from "../../../types/catalog";
import { ProductImage } from "../ProductImage/ProductImage";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StoreProductCard.module.scss";

interface IStoreProductCardProps {
  item: ICatalogItem;
  onOpen: (item: ICatalogItem) => void;
}

export const StoreProductCard = ({ item, onOpen }: IStoreProductCardProps) => {
  const { locale, t } = useTranslation();
  const details = [item.description, item.variant].filter(Boolean).join(" · ");
  const hasDiscount = item.price !== null && item.discountPercent > 0;

  return (
    <article className={styles.card}>
      {/* Mouse shortcut only; the title button below is the accessible control. */}
      <button
        type="button"
        className={styles.media}
        onClick={() => onOpen(item)}
        tabIndex={-1}
        aria-hidden="true"
      >
        <ProductImage
          src={item.imageUrl}
          alt=""
          sizes="(max-width: 700px) 116px, (max-width: 950px) 45vw, 22vw"
        />
        {item.finalPrice !== null ? (
          <span className={styles.price}>
            {hasDiscount && item.price !== null ? (
              <s className={styles.oldPrice}>{formatPrice(item.price, locale)}</s>
            ) : null}
            {formatPrice(item.finalPrice, locale)}
          </span>
        ) : null}
      </button>
      <div className={styles.copy}>
        <div>
          <h3>
            <button
              type="button"
              className={styles.titleButton}
              onClick={() => onOpen(item)}
              aria-haspopup="dialog"
              lang="hy"
            >
              {item.name}
            </button>
          </h3>
          {details ? <p lang="hy">{details}</p> : null}
          {item.author ? (
            <p className={styles.author} lang="hy">
              {item.author}
            </p>
          ) : null}
          {item.inStock ? null : <p className={styles.stock}>{t("storeOutOfStock")}</p>}
        </div>
        <Link className={styles.action} href="/contacts#inquiry">
          {t("storeAskAboutItem")} <Icon name="arrowRight" />
        </Link>
      </div>
    </article>
  );
};
