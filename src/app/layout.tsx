import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { LocaleProvider } from "../i18n/LocaleProvider";
import { ThemeProvider } from "../theme/ThemeProvider";
import "./globals.scss";

type TRootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export const metadata: Metadata = {
  title: "Large Art-Studio | Photo, Design, Print & Store",
  description:
    "Photo and video production, design, print, and studio goods from Large Art-Studio in Yerevan.",
};

const RootLayout = ({ children }: TRootLayoutProps) => (
  <html lang="en" suppressHydrationWarning>
    <head>
      <Script id="theme-preference" strategy="beforeInteractive">
        {`(() => {
          try {
            const storedTheme = localStorage.getItem("large-art-theme");
            const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
            document.documentElement.dataset.theme =
              storedTheme === "light" || storedTheme === "dark"
                ? storedTheme
                : systemPrefersLight
                  ? "light"
                  : "dark";
          } catch {
            document.documentElement.dataset.theme = "dark";
          }
        })();`}
      </Script>
    </head>
    <body>
      <ThemeProvider>
        <LocaleProvider>{children}</LocaleProvider>
      </ThemeProvider>
    </body>
  </html>
);

export default RootLayout;
