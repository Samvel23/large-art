import type { Metadata } from "next";
import { headers } from "next/headers";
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
  title: "Large-art Studio | Տպագրություն, դիզայն, լուսանկար և տեսանկարահանում Երևանում",
  description:
    "Տպագրություն, գրաֆիկական դիզայն, լուսանկարչություն, տեսանկարահանում և գրախանութ Large-art Studio-ում, Երևան։",
};

// Armenian is the default and server-rendered language (Language law Art. 4, Advertising law
// Art. 5: Armenian first); visitors can switch to English or Russian.
const RootLayout = async ({ children }: TRootLayoutProps) => {
  // Set by src/proxy.ts. Reading request headers also makes every page render per request,
  // which a per-request CSP nonce needs.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="hy"
      data-theme="dark"
      suppressHydrationWarning
      className={`${notoSans.variable} ${notoSansArmenian.variable}`}
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themePreferenceScript }} />
      </head>
      <body>
        <ThemeProvider>
          <LocaleProvider>{children}</LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
};

export default RootLayout;
