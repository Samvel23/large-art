import type { TTranslationKey } from "./LocaleProvider";

// Category names in the shop database are English-only; ids map to localized labels.
const storeCategoryLabels: Partial<Record<number, TTranslationKey>> = {
  1: "storeCategory1",
  2: "storeCategory2",
  3: "storeCategory3",
  4: "storeCategory4",
  5: "storeCategory5",
};

export const getStoreCategoryLabelKey = (categoryId: number): TTranslationKey | undefined =>
  storeCategoryLabels[categoryId];
