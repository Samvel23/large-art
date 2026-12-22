import type { TTranslationKey } from "../i18n/LocaleProvider";

// Seller facts supplied by the owner (2026-12-22), shown on /seller and in the About section.
// The registered name stays in Armenian in every locale: it is the name on the registration
// documents, and a transliteration could differ from them.
export const SELLER_LEGAL_NAME = "ԱՁ Դեմիրխանյան Գոռ Արմանի";

export interface IOpeningHours {
  days: TTranslationKey;
  time: string;
  breakTime?: string;
}

export const OPENING_HOURS: IOpeningHours[] = [
  { days: "hoursWeekdays", time: "09:30–23:00", breakTime: "19:00–21:30" },
  { days: "hoursWeekend", time: "11:00–18:00" },
];

export const PAYMENT_METHODS: TTranslationKey[] = [
  "paymentCard",
  "paymentCash",
  "paymentCashless",
  "paymentQr",
];
