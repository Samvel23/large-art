"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  startTransition,
  type ReactNode,
} from "react";
import english from "./dictionaries/en.json";
import armenian from "./dictionaries/hy.json";
import russian from "./dictionaries/ru.json";
import styles from "./LocaleProvider.module.scss";
import type { TLocale } from "../types/studio";

export type TTranslationKey = keyof typeof english;

interface ILocaleContextValue {
  locale: TLocale;
  setLocale: (locale: TLocale) => void;
  t: (key: TTranslationKey) => string;
}

interface ILocaleProviderProps {
  children: ReactNode;
}

const dictionaries = {
  en: english,
  hy: armenian,
  ru: russian,
} satisfies Record<TLocale, typeof english>;

const LocaleContext = createContext<ILocaleContextValue | null>(null);

export const LocaleProvider = ({ children }: ILocaleProviderProps) => {
  const [locale, setLocale] = useState<TLocale>("en");

  useEffect(() => {
    const savedLocale = window.localStorage.getItem("large-art-locale");
    if (savedLocale === "en" || savedLocale === "hy" || savedLocale === "ru") {
      startTransition(() => setLocale(savedLocale));
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem("large-art-locale", locale);
  }, [locale]);

  const contextValue = useMemo<ILocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key) => dictionaries[locale][key],
    }),
    [locale],
  );

  return (
    <div className={styles.provider}>
      <LocaleContext.Provider value={contextValue}>
        {children}
      </LocaleContext.Provider>
    </div>
  );
};

export const useTranslation = (): ILocaleContextValue => {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error("useTranslation must be used within a LocaleProvider.");
  }

  return context;
};
