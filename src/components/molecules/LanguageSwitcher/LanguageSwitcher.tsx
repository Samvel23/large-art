import { useTranslation } from "../../../i18n/LocaleProvider";
import styles from "./LanguageSwitcher.module.scss";

export const LanguageSwitcher = () => {
  const { locale, setLocale, t } = useTranslation();

  return (
    <div className={styles.switcher} role="group" aria-label={t("languageLabel")}>
      <button
        type="button"
        className={locale === "hy" ? styles.active : ""}
        aria-pressed={locale === "hy"}
        onClick={() => setLocale("hy")}
      >
        ARM
      </button>
      <button
        type="button"
        className={locale === "en" ? styles.active : ""}
        aria-pressed={locale === "en"}
        onClick={() => setLocale("en")}
      >
        ENG
      </button>
      <button
        type="button"
        className={locale === "ru" ? styles.active : ""}
        aria-pressed={locale === "ru"}
        onClick={() => setLocale("ru")}
      >
        RU
      </button>
    </div>
  );
};
