import { useTranslation } from "../../../i18n/LocaleProvider";
import { Wordmark } from "../../atoms/Wordmark/Wordmark";
import styles from "./SiteFooter.module.scss";

export const SiteFooter = () => {
  const { t } = useTranslation();

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <Wordmark />
        <p>{t("footerLine")}</p>
        <a href="/contacts">{t("navContacts")} <span aria-hidden="true">↗</span></a>
      </div>
      <div className={styles.bottom}>
        <span>{t("footerRights")}</span>
        <a href="#top">{t("brandName")} ↑</a>
      </div>
    </footer>
  );
};
