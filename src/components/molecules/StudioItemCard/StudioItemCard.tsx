import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import type { IStudioItem } from "../../../types/studio";
import styles from "./StudioItemCard.module.scss";

interface IStudioItemCardProps {
  item: IStudioItem;
  index: number;
  product?: boolean;
  variant?: "blue" | "orange";
}

export const StudioItemCard = ({
  item,
  index,
  product = false,
  variant,
}: IStudioItemCardProps) => {
  const { locale, t } = useTranslation();
  const href = item.href ?? "/contacts#inquiry";

  return (
    <article
      className={`${styles.card} ${product ? styles.product : ""} ${
        variant ? styles[variant] : ""
      }`}
    >
      <Link className={styles.imageLink} href={href} aria-label={item.title[locale]}>
        <Image
          className={styles.image}
          src={item.imageUrl}
          alt={item.imageAlt[locale]}
          fill
          sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 30vw"
        />
        <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
        {product && item.price ? (
          <span className={styles.price}>{item.price}</span>
        ) : null}
      </Link>
      <div className={styles.copy}>
        <div>
          <h3>{item.title[locale]}</h3>
          <p>{item.description[locale]}</p>
        </div>
        {product ? (
          <Link className={styles.action} href="/contacts#inquiry">
            {t("addToInquiry")} <span aria-hidden="true">↗</span>
          </Link>
        ) : (
          <Link className={styles.action} href={href}>
            {t("viewDetails")} <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </article>
  );
};
