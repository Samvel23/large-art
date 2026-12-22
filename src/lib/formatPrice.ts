import type { TLocale } from "../types/studio";

// Fixed separators instead of Intl.NumberFormat: Node and browsers ship different ICU data
// (hy-AM is "12 345" in Node 24 and "12,345" in some Chromium builds), and a price rendered
// differently on the server and in the browser breaks hydration.
const groupSeparators: Record<TLocale, string> = {
  en: ",",
  hy: "\u00a0",
  ru: "\u00a0",
};

export const formatPrice = (value: number, locale: TLocale): string => {
  const rounded = Math.round(value);
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparators[locale]);
  return `${rounded < 0 ? "-" : ""}${digits} ֏`;
};
