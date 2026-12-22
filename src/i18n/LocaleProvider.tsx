"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import english from "./dictionaries/en.json";
import armenian from "./dictionaries/hy.json";
import russian from "./dictionaries/ru.json";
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

// The saved language is an external store (localStorage), read like the theme. It reports the
// saved value only once every streamed Suspense section has arrived and the browser is idle.
// A section (e.g. the store catalog) that streams in after a language change would hydrate in
// another language than its server HTML (React error 418). The `load` event is not enough: it
// can fire before the last section arrives.
const STORAGE_KEY = "large-art-locale";
const localeChangeEvent = "large-art-locale-change";
const DEFAULT_LOCALE: TLocale = "hy";
// React's server markers: "$?" = section still streaming, "$~" = queued for reveal.
const PENDING_BOUNDARY_MARKERS = new Set(["$?", "$~"]);
// Give up waiting after this; a late section then client-renders instead of hydrating.
const RESTORE_WAIT_LIMIT_MS = 10_000;
// The choice made in this tab; applies even when storage is blocked.
let chosenLocale: TLocale | null = null;
let restoreReady = false;
let restoreScheduled = false;

const isLocale = (value: unknown): value is TLocale =>
  value === "en" || value === "hy" || value === "ru";

const hasPendingBoundary = (): boolean => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT);
  while (walker.nextNode()) {
    if (PENDING_BOUNDARY_MARKERS.has((walker.currentNode as Comment).data)) {
      return true;
    }
  }
  return false;
};

const scheduleRestore = () => {
  if (restoreScheduled) {
    return;
  }
  restoreScheduled = true;

  const finish = () => {
    restoreReady = true;
    window.dispatchEvent(new Event(localeChangeEvent));
  };
  // Idle = React has run its queued hydration work. Safari lacks requestIdleCallback.
  const finishWhenIdle = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(finish, { timeout: 1000 });
    } else {
      setTimeout(finish, 50);
    }
  };

  if (!hasPendingBoundary()) {
    finishWhenIdle();
    return;
  }
  const observer = new MutationObserver(() => {
    if (!hasPendingBoundary()) {
      stop();
    }
  });
  const fallback = setTimeout(() => stop(), RESTORE_WAIT_LIMIT_MS);
  const stop = () => {
    observer.disconnect();
    clearTimeout(fallback);
    finishWhenIdle();
  };
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
};

const subscribeToLocale = (onStoreChange: () => void): (() => void) => {
  window.addEventListener(localeChangeEvent, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  scheduleRestore();
  return () => {
    window.removeEventListener(localeChangeEvent, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
};

const getLocaleSnapshot = (): TLocale => {
  if (chosenLocale) {
    return chosenLocale;
  }
  if (!restoreReady) {
    return DEFAULT_LOCALE;
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) {
      return saved;
    }
  } catch {
    // Storage blocked: fall through.
  }
  return DEFAULT_LOCALE;
};

const getServerLocaleSnapshot = (): TLocale => DEFAULT_LOCALE;

export const LocaleProvider = ({ children }: ILocaleProviderProps) => {
  const locale = useSyncExternalStore(
    subscribeToLocale,
    getLocaleSnapshot,
    getServerLocaleSnapshot,
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Saved only when the visitor picks a language; a first visit writes nothing.
  const chooseLocale = useCallback((nextLocale: TLocale) => {
    chosenLocale = nextLocale;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLocale);
    } catch (error) {
      console.error("Unable to save the selected language.", error);
    }
    window.dispatchEvent(new Event(localeChangeEvent));
  }, []);

  const contextValue = useMemo<ILocaleContextValue>(
    () => ({
      locale,
      setLocale: chooseLocale,
      t: (key) => dictionaries[locale][key],
    }),
    [locale, chooseLocale],
  );

  return <LocaleContext.Provider value={contextValue}>{children}</LocaleContext.Provider>;
};

export const useTranslation = (): ILocaleContextValue => {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error("useTranslation must be used within a LocaleProvider.");
  }

  return context;
};
