"use client";

import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { LanguageSwitcher } from "../../molecules/LanguageSwitcher/LanguageSwitcher";
import { ThemeToggle } from "../../molecules/ThemeToggle/ThemeToggle";
import { Wordmark } from "../../atoms/Wordmark/Wordmark";
import styles from "./SiteHeader.module.scss";

export const SiteHeader = () => {
  const { t } = useTranslation();

  return (
    <header className={styles.header}>
      <a className={styles.skipLink} href="#main">
        {t("skipToContent")}
      </a>
      <Wordmark />
      <nav className={styles.navigation} aria-label={t("brandName")}>
        <Link href="/photo-video">{t("navPhoto")}</Link>
        <Link href="/design-print">{t("navDesign")}</Link>
        <Link href="/data-matrix">{t("navDataMatrix")}</Link>
        <Link href="/store">{t("navStore")}</Link>
        <Link href="/services">{t("navServices")}</Link>
        <Link href="/contacts">{t("navContacts")}</Link>
      </nav>
      <div className={styles.actions}>
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
};
