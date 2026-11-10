import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import styles from "./Wordmark.module.scss";

export const Wordmark = () => {
  const { t } = useTranslation();

  return (
    <Link className={styles.wordmark} href="/" aria-label={t("brandName")}>
      <Image
        className={styles.logo}
        src="/la_logo.png"
        alt=""
        width={58}
        height={58}
        priority
      />
      <span>{t("brandName")}</span>
    </Link>
  );
};
