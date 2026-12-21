import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { Wordmark } from "../../atoms/Wordmark/Wordmark";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./SiteFooter.module.scss";

export const SiteFooter = () => {
  const { t } = useTranslation();

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <Wordmark />
        <nav className={styles.nav} aria-label={t("brandName")}>
          <Link href="/photo-video">{t("navPhoto")}</Link>
          <Link href="/design-print">{t("navDesign")}</Link>
          <Link href="/store">{t("navStore")}</Link>
          <Link href="/services">{t("navServices")}</Link>
          <Link href="/contacts">{t("navContacts")}</Link>
        </nav>
        <p>{t("footerLine")}</p>
      </div>
      <div className={styles.bottom}>
        <span>{t("footerRights")}</span>
        <a href="#top">
          {t("brandName")} <Icon name="arrowUp" />
        </a>
      </div>
    </footer>
  );
};
