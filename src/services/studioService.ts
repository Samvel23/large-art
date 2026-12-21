import { mockStudioRepository } from "../repositories/mockStudioRepository";
import type { IStudioItem, IStudioPageData, TStudioPage } from "../types/studio";

const pillarIds = [
  "photo-video-pillar",
  "design-print-pillar",
  "studio-store-pillar",
];

const pageCategories: Partial<Record<TStudioPage, IStudioItem["category"][]>> = {
  "photo-video": ["photo"],
  "design-print": ["design"],
  store: ["store"],
  services: ["service"],
};

// TODO(backend): swap mockStudioRepository for a DB/CMS-backed repository and
// add caching/revalidation (e.g. `revalidate` tags) when real data connects.
export const getStudioPageData = async (
  page: TStudioPage,
): Promise<IStudioPageData> => {
  const [allItems, partners] = await Promise.all([
    mockStudioRepository.getItems(),
    page === "home" ? mockStudioRepository.getPartners() : Promise.resolve([]),
  ]);
  const pillars = allItems.filter((item) => pillarIds.includes(item.id));
  const categories = pageCategories[page];

  const items = categories
    ? allItems.filter(
        (item) => categories.includes(item.category) && !pillarIds.includes(item.id),
      )
    : [];

  return { pillars, items, partners };
};
