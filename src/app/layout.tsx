import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Noto_Sans, Noto_Sans_Armenian } from "next/font/google";
import { LocaleProvider } from "../i18n/LocaleProvider";
import { ThemeProvider } from "../theme/ThemeProvider";
import "./globals.scss";

type TRootLayoutProps = Readonly<{
  children: ReactNode;
}>;

const notoSans = Noto_Sans({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
  display: "swap",
});

const notoSansArmenian = Noto_Sans_Armenian({
  subsets: ["armenian", "latin"],
  variable: "--font-armenian",
  display: "swap",
});

const themePreferenceScript = `(() => {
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
})();`;

export const metadata: Metadata = {
  title: "Large Art-Studio | Print, Design, Photo & Video in Yerevan",
  description:
    "Explore printing, graphic design, photography, video production and studio goods at Large Art-Studio in Yerevan.",
};

const RootLayout = ({ children }: TRootLayoutProps) => (
  <html
    lang="en"
    data-theme="dark"
    suppressHydrationWarning
    className={`${notoSans.variable} ${notoSansArmenian.variable}`}
  >
    <head>
      <script dangerouslySetInnerHTML={{ __html: themePreferenceScript }} />
    </head>
    <body>
      <ThemeProvider>
        <LocaleProvider>{children}</LocaleProvider>
      </ThemeProvider>
    </body>
  </html>
);

export default RootLayout;
