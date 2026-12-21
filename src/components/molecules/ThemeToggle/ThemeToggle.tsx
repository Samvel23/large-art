"use client";

import { useTheme } from "../../../theme/ThemeProvider";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./ThemeToggle.module.scss";

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const isLight = theme === "light";

  return (
    <button
      className={styles.toggle}
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? t("themeToDark") : t("themeToLight")}
      onClick={toggleTheme}
    >
      <span className={styles.icon} aria-hidden="true">
        <Icon name={isLight ? "sun" : "moon"} />
      </span>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
    </button>
  );
};
