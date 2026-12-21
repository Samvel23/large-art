import { useTranslation } from "../../../i18n/LocaleProvider";
import type { TLocale } from "../../../types/studio";
import styles from "./LanguageSwitcher.module.scss";

interface ILanguageOption {
  locale: TLocale;
  label: string;
}

// Short codes are the same in every locale, so they are not translated.
const languages: ILanguageOption[] = [
  { locale: "hy", label: "ARM" },
  { locale: "en", label: "ENG" },
  { locale: "ru", label: "RU" },
];

export const LanguageSwitcher = () => {
  const { locale, setLocale, t } = useTranslation();

  return (
    <div className={styles.switcher} role="group" aria-label={t("languageLabel")}>
      {languages.map((language) => (
        <button
          key={language.locale}
          type="button"
          className={locale === language.locale ? styles.active : ""}
          aria-pressed={locale === language.locale}
          onClick={() => setLocale(language.locale)}
        >
          {language.label}
        </button>
      ))}
    </div>
  );
};
