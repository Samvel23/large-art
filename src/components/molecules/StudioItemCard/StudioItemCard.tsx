import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { pointerTilt } from "../../../lib/motion";
import type { IStudioItem } from "../../../types/studio";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StudioItemCard.module.scss";

interface IStudioItemCardProps {
  item: IStudioItem;
  product?: boolean;
}

export const StudioItemCard = ({
  item,
  product = false,
}: IStudioItemCardProps) => {
  const { locale, t } = useTranslation();
  const href = item.href ?? "/contacts#inquiry";

  return (
    <article className={`${styles.card} ${product ? styles.product : ""}`} {...pointerTilt}>
      <Link className={styles.imageLink} href={href} aria-label={item.title[locale]}>
        <Image
          className={styles.image}
          src={item.imageUrl}
          alt={item.imageAlt[locale]}
          fill
          sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 30vw"
        />
        {product && item.price ? (
          <span className={styles.price}>{item.price}</span>
        ) : null}
      </Link>
      <div className={styles.copy}>
        <div>
          <h3>{item.title[locale]}</h3>
          <p>{item.description[locale]}</p>
        </div>
        <Link className={styles.action} href={product ? "/contacts#inquiry" : href}>
          {t(product ? "addToInquiry" : "viewDetails")} <Icon name="arrowRight" />
        </Link>
      </div>
    </article>
  );
};
