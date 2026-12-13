import type { TLocale } from "../types/studio";

const numberLocales: Record<TLocale, string> = {
  en: "en-US",
  hy: "hy-AM",
  ru: "ru-RU",
};

export const formatPrice = (value: number, locale: TLocale): string =>
  `${new Intl.NumberFormat(numberLocales[locale], { maximumFractionDigits: 0 }).format(value)} ֏`;
