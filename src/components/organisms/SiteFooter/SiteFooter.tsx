import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { Wordmark } from "../../atoms/Wordmark/Wordmark";
import { Icon } from "../../atoms/Icon/Icon";
import { SELLER_LEGAL_NAME } from "../../../lib/sellerInfo";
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
      <nav className={styles.legal} aria-label={t("footerLegalLabel")}>
        <Link href="/legal">{t("footerLegal")}</Link>
        <Link href="/credits">{t("footerCredits")}</Link>
      </nav>
      <div className={styles.bottom}>
        <span>
          {t("footerRights")} · <span lang="hy">{SELLER_LEGAL_NAME}</span>
        </span>
        <a href="#top">
          {t("brandName")} <Icon name="arrowUp" />
        </a>
      </div>
    </footer>
  );
};
