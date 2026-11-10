"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import styles from "./ThemeProvider.module.scss";

export type TTheme = "dark" | "light";

interface IThemeContextValue {
  theme: TTheme;
  toggleTheme: () => void;
}

interface IThemeProviderProps {
  children: ReactNode;
}

const ThemeContext = createContext<IThemeContextValue | null>(null);

const themeChangeEvent = "large-art-theme-change";

const subscribeToTheme = (onStoreChange: () => void): (() => void) => {
  window.addEventListener(themeChangeEvent, onStoreChange);

  return () => window.removeEventListener(themeChangeEvent, onStoreChange);
};

const getThemeSnapshot = (): TTheme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

const getServerThemeSnapshot = (): TTheme => "dark";

export const ThemeProvider = ({ children }: IThemeProviderProps) => {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const contextValue = useMemo<IThemeContextValue>(
    () => ({
      theme,
      toggleTheme: () => {
        const nextTheme = theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = nextTheme;
        window.dispatchEvent(new Event(themeChangeEvent));

        try {
          window.localStorage.setItem("large-art-theme", nextTheme);
        } catch (error) {
          console.error("Unable to save the selected color theme.", error);
        }
      },
    }),
    [theme],
  );

  return (
    <div className={styles.provider}>
      <ThemeContext.Provider value={contextValue}>
        {children}
      </ThemeContext.Provider>
    </div>
  );
};

export const useTheme = (): IThemeContextValue => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }

  return context;
};
