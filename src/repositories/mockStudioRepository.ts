import type { IStudioItem, IStudioPartner, IStudioRepository } from "../types/studio";

// TODO(backend): replace with a CMS/DB query (e.g. SELECT from `studio_items`
// joined with localized titles/descriptions and image URLs). Keep the
// IStudioRepository contract so services and UI do not change.
const items: IStudioItem[] = [
  {
    id: "photo-video-pillar",
    category: "photo",
    title: {
      en: "Photo / Video",
      hy: "Լուսանկար / Տեսանյութ",
      ru: "Фото / Видео",
    },
    description: {
      en: "Photography, video production and editing for client projects.",
      hy: "Լուսանկարահանում, տեսանյութերի արտադրություն և մոնտաժ։",
      ru: "Фотосъёмка, видеопроизводство и монтаж для проектов.",
    },
    imageUrl: "/images/studio/photo-video.svg",
    imageAlt: {
      en: "Illustration of a camera",
      hy: "Տեսախցիկի նկարազարդում",
      ru: "Иллюстрация: фотоаппарат",
    },
    href: "/photo-video",
  },
  {
    id: "design-print-pillar",
    category: "design",
    title: {
      en: "Design & Print",
      hy: "Դիզայն և տպագրություն",
      ru: "Дизайн и печать",
    },
    description: {
      en: "Graphic design, packaging and printed materials.",
      hy: "Գրաֆիկական դիզայն, փաթեթավորում և տպագիր նյութեր։",
      ru: "Графический дизайн, упаковка и печатная продукция.",
    },
    imageUrl: "/images/studio/design-print.svg",
    imageAlt: {
      en: "Illustration of a pen nib",
      hy: "Գրչածայրի նկարազարդում",
      ru: "Иллюстрация: перо ручки",
    },
    href: "/design-print",
  },
  {
    id: "studio-store-pillar",
    category: "store",
    title: {
      en: "Store",
      hy: "Խանութ",
      ru: "Магазин",
    },
    description: {
      en: "Books, stationery, games and gift boxes available from our showroom.",
      hy: "Գրքեր, պիտույքներ, խաղեր և նվերներ։",
      ru: "Книги, канцелярия, игры и подарочные наборы в нашем шоуруме.",
    },
    imageUrl: "/images/studio/studio-store.svg",
    imageAlt: {
      en: "Illustration of a shopfront",
      hy: "Խանութի նկարազարդում",
      ru: "Иллюстрация: витрина магазина",
    },
    href: "/store",
  },
  {
    id: "brand-photography",
    category: "photo",
    title: {
      en: "Photography",
      hy: "Լուսանկարահանում",
      ru: "Фотосъёмка",
    },
    description: {
      en: "Photography for products and studio projects.",
      hy: "Ապրանքների և նախագծերի լուսանկարահանում։",
      ru: "Фотосъёмка товаров и проектов студии.",
    },
    imageUrl: "/images/studio/photography.svg",
    imageAlt: {
      en: "Illustration of a retro camera",
      hy: "Ռետրո տեսախցիկի նկարազարդում",
      ru: "Иллюстрация: ретро-фотоаппарат",
    },
  },
  {
    id: "video-production",
    category: "photo",
    title: {
      en: "Video production",
      hy: "Տեսանյութերի արտադրություն",
      ru: "Видеопроизводство",
    },
    description: {
      en: "Planning, filming and editing video content.",
      hy: "Տեսանյութերի պլանավորում, նկարահանում և մոնտաժ։",
      ru: "Планирование, съёмка и монтаж видеоматериалов.",
    },
    imageUrl: "/images/studio/video-production.svg",
    imageAlt: {
      en: "Illustration of a video camera",
      hy: "Տեսախցիկի նկարազարդում",
      ru: "Иллюстрация: видеокамера",
    },
  },
  {
    id: "motion-editing",
    category: "photo",
    title: {
      en: "Video editing",
      hy: "Տեսամոնտաժ",
      ru: "Видеомонтаж",
    },
    description: {
      en: "Editing and assembling footage into a finished video.",
      hy: "Կադրերի մոնտաժ և պատրաստի տեսանյութ։",
      ru: "Монтаж материала и сборка готового видео.",
    },
    imageUrl: "/images/studio/video-editing.svg",
    imageAlt: {
      en: "Illustration of a film strip",
      hy: "Ժապավենի նկարազարդում",
      ru: "Иллюстрация: киноплёнка",
    },
  },
  {
    id: "visual-identity",
    category: "design",
    title: {
      en: "Graphic design",
      hy: "Գրաֆիկական դիզայն",
      ru: "Графический дизайн",
    },
    description: {
      en: "Design for printed materials, product labels and other studio projects.",
      hy: "Տպագիր նյութերի, ապրանքային պիտակների և այլ նախագծերի դիզայն։",
      ru: "Дизайн печатных материалов, этикеток и других проектов студии.",
    },
    imageUrl: "/images/studio/graphic-design.svg",
    imageAlt: {
      en: "Illustration of a paint palette",
      hy: "Ներկապնակի նկարազարդում",
      ru: "Иллюстрация: палитра",
    },
  },
  {
    id: "print-workshop",
    category: "design",
    title: {
      en: "Print services",
      hy: "Տպագրական ծառայություններ",
      ru: "Услуги печати",
    },
    description: {
      en: "Tell us the format, material and quantity for your print order.",
      hy: "Նշեք տպագրության չափը, նյութը և քանակը։",
      ru: "Укажите формат, материал и тираж печатного заказа.",
    },
    imageUrl: "/images/studio/print-services.svg",
    imageAlt: {
      en: "Illustration of a printer",
      hy: "Տպիչի նկարազարդում",
      ru: "Иллюстрация: принтер",
    },
  },
  {
    id: "packaging",
    category: "design",
    title: {
      en: "Packaging & labels",
      hy: "Փաթեթավորում և պիտակներ",
      ru: "Упаковка и этикетки",
    },
    description: {
      en: "Packaging and labels prepared for your product and print requirements.",
      hy: "Փաթեթավորում և պիտակներ՝ ըստ ապրանքի և տպագրության պահանջների։",
      ru: "Упаковка и этикетки с учётом товара и требований к печати.",
    },
    imageUrl: "/images/studio/packaging.svg",
    imageAlt: {
      en: "Illustration of an open box",
      hy: "Բաց տուփի նկարազարդում",
      ru: "Иллюстрация: открытая коробка",
    },
  },
  {
    id: "gift-box",
    category: "store",
    title: {
      en: "Studio gift boxes",
      hy: "Նվերների տուփեր",
      ru: "Подарочные наборы студии",
    },
    description: {
      en: "Ask the showroom about the gift box options currently available.",
      hy: "Ճշտեք գրախանութում հասանելի նվերների տուփերը։",
      ru: "Уточните в шоуруме, какие подарочные наборы доступны сейчас.",
    },
    imageUrl: "/images/studio/gift-boxes.svg",
    imageAlt: {
      en: "Illustration of a gift box",
      hy: "Նվերի տուփի նկարազարդում",
      ru: "Иллюстрация: подарочная коробка",
    },
  },
  {
    id: "store-books",
    category: "store",
    title: {
      en: "Books",
      hy: "Գրքեր",
      ru: "Книги",
    },
    description: {
      en: "Ask the showroom about books currently available in the store.",
      hy: "Ճշտեք գրախանութում հասանելի գրքերը։",
      ru: "Уточните в шоуруме, какие книги сейчас есть в продаже.",
    },
    imageUrl: "/images/studio/books.svg",
    imageAlt: {
      en: "Illustration of an open book",
      hy: "Բաց գրքի նկարազարդում",
      ru: "Иллюстрация: открытая книга",
    },
  },
  {
    id: "store-stationery",
    category: "store",
    title: {
      en: "Stationery",
      hy: "Գրենական պիտույքներ",
      ru: "Канцелярские товары",
    },
    description: {
      en: "Ask the showroom about stationery currently available in the store.",
      hy: "Ճշտեք գրախանութում հասանելի գրենական պիտույքները։",
      ru: "Уточните в шоуруме, какие канцелярские товары сейчас есть в продаже.",
    },
    imageUrl: "/images/studio/stationery.svg",
    imageAlt: {
      en: "Illustration of a pencil",
      hy: "Մատիտի նկարազարդում",
      ru: "Иллюстрация: карандаш",
    },
  },
  {
    id: "store-games",
    category: "store",
    title: {
      en: "Games",
      hy: "Խաղեր",
      ru: "Игры",
    },
    description: {
      en: "Ask the showroom about games currently available in the store.",
      hy: "Ճշտեք գրախանութում հասանելի խաղերը։",
      ru: "Уточните в шоуруме, какие игры сейчас есть в продаже.",
    },
    imageUrl: "/images/studio/games.svg",
    imageAlt: {
      en: "Illustration of dice",
      hy: "Զառերի նկարազարդում",
      ru: "Иллюстрация: игральные кубики",
    },
  },
  {
    id: "interior-design",
    category: "service",
    title: {
      en: "Interior and environmental design",
      hy: "Ինտերիերի և միջավայրի դիզայն",
      ru: "Дизайн интерьера и среды",
    },
    description: {
      en: "Interior design and spatial presentation for your project.",
      hy: "Ինտերիերի դիզայն և տարածքի ձևավորում։",
      ru: "Дизайн интерьера и оформление пространства для вашего проекта.",
    },
    imageUrl: "/images/studio/interior-design.svg",
    imageAlt: {
      en: "Illustration of a sofa",
      hy: "Բազմոցի նկարազարդում",
      ru: "Иллюстрация: диван",
    },
  },
  {
    id: "website-creation",
    category: "service",
    title: {
      en: "Website creation",
      hy: "Կայքերի պատրաստում",
      ru: "Создание сайтов",
    },
    description: {
      en: "Discuss a website project with the studio team.",
      hy: "Քննարկեք կայքի նախագիծը ստուդիայի թիմի հետ։",
      ru: "Обсудите проект сайта с командой студии.",
    },
    imageUrl: "/images/studio/website.svg",
    imageAlt: {
      en: "Illustration of a laptop with code",
      hy: "Կոդով նոութբուքի նկարազարդում",
      ru: "Иллюстрация: ноутбук с кодом",
    },
  },
  {
    id: "lamination-binding",
    category: "service",
    title: {
      en: "Lamination and binding",
      hy: "Լամինացում և կազմարարություն",
      ru: "Ламинация и переплёт",
    },
    description: {
      en: "Ask about finishing options for printed documents and materials.",
      hy: "Հարցրեք տպագիր նյութերի վերջնամշակման տարբերակների մասին։",
      ru: "Уточните варианты обработки печатных документов и материалов.",
    },
    imageUrl: "/images/studio/lamination-binding.svg",
    imageAlt: {
      en: "Illustration of stacked sheets",
      hy: "Թերթերի կույտի նկարազարդում",
      ru: "Иллюстрация: стопка листов",
    },
  },
  {
    id: "badges",
    category: "service",
    title: {
      en: "Badges and name tags",
      hy: "Կրծքանշաններ և բեյջեր",
      ru: "Значки и бейджи",
    },
    description: {
      en: "Printed badges and name tags for teams and organisations.",
      hy: "Տպագիր կրծքանշաններ և բեյջեր թիմերի և կազմակերպությունների համար։",
      ru: "Печатные значки и бейджи для команд и организаций.",
    },
    imageUrl: "/images/studio/badges.svg",
    imageAlt: {
      en: "Illustration of a name badge",
      hy: "Անվանաքարտի նկարազարդում",
      ru: "Иллюстрация: бейдж",
    },
  },
  {
    id: "photo-video-service",
    category: "service",
    title: {
      en: "Photo and video production",
      hy: "Լուսանկարահանում և տեսանյութերի արտադրություն",
      ru: "Фото- и видеопроизводство",
    },
    description: {
      en: "Photography, filming and editing for your project.",
      hy: "Լուսանկարահանում, տեսանկարահանում և մոնտաժ ձեր նախագծի համար։",
      ru: "Фотосъёмка, видеосъёмка и монтаж для вашего проекта.",
    },
    imageUrl: "/images/studio/photo-video-service.svg",
    imageAlt: {
      en: "Illustration of a clapperboard",
      hy: "Կինոհարվածիչի նկարազարդում",
      ru: "Иллюстрация: хлопушка",
    },
  },
  {
    id: "window-film",
    category: "service",
    title: {
      en: "Window film",
      hy: "Ապակիների թաղանթապատում",
      ru: "Плёнка для стекла",
    },
    description: {
      en: "Ask about film options for windows and glass surfaces.",
      hy: "Հարցրեք պատուհանների և ապակե մակերեսների թաղանթապատման հնարավորությունների մասին։",
      ru: "Уточните варианты оклейки окон и стеклянных поверхностей плёнкой.",
    },
    imageUrl: "/images/studio/window-film.svg",
    imageAlt: {
      en: "Illustration of a window",
      hy: "Պատուհանի նկարազարդում",
      ru: "Иллюстрация: окно",
    },
  },
  {
    id: "training",
    category: "service",
    title: {
      en: "Training courses",
      hy: "Ուսուցողական դասընթացներ",
      ru: "Обучающие курсы",
    },
    description: {
      en: "Contact us to ask about available studio courses.",
      hy: "Կապվեք մեզ հետ՝ հասանելի դասընթացների մասին տեղեկանալու համար։",
      ru: "Свяжитесь с нами, чтобы узнать о доступных курсах студии.",
    },
    imageUrl: "/images/studio/training.svg",
    imageAlt: {
      en: "Illustration of a trainer at a board",
      hy: "Գրատախտակի մոտ դասընթացավարի նկարազարդում",
      ru: "Иллюстрация: преподаватель у доски",
    },
  },
  {
    id: "ribbon-printing",
    category: "service",
    title: {
      en: "Ribbon printing",
      hy: "Տպագրություն ժապավենների վրա",
      ru: "Печать на лентах",
    },
    description: {
      en: "Ask about printed ribbons for your project or packaging.",
      hy: "Հարցրեք նախագծի կամ փաթեթավորման համար տպագիր ժապավենների մասին։",
      ru: "Уточните возможность печати на лентах для проекта или упаковки.",
    },
    imageUrl: "/images/studio/ribbon-printing.svg",
    imageAlt: {
      en: "Illustration of a ribbon",
      hy: "Ժապավենի նկարազարդում",
      ru: "Иллюстрация: лента",
    },
  },
];

// Taken from largeart.org (2026-12). Years are as published there; update them yearly.
const partners: IStudioPartner[] = [
  { id: "emark", name: "emark", logoUrl: "/images/partners/emark.webp", partnerYears: null },
  { id: "yerevan-city", name: "Yerevan City", logoUrl: "/images/partners/yerevan-city.png", partnerYears: 1 },
  { id: "viridian", name: "Viridian", logoUrl: "/images/partners/viridian.webp", partnerYears: 1 },
  {
    id: "rozelita-eltaroz",
    name: "Rozelita-Eltaroz",
    logoUrl: "/images/partners/rozelita-eltaroz.webp",
    partnerYears: 13,
  },
  { id: "velvet", name: "Velvet", logoUrl: "/images/partners/velvet.webp", partnerYears: 7 },
  { id: "yerevibe", name: "YereVibe", logoUrl: "/images/partners/yerevibe.webp", partnerYears: 1 },
  { id: "murzilka", name: "Murzilka", logoUrl: "/images/partners/murzilka.webp", partnerYears: 4 },
  { id: "sparapet", name: "Sparapet", logoUrl: "/images/partners/sparapet.webp", partnerYears: 1 },
];

export const mockStudioRepository: IStudioRepository = {
  getItems: async () => items,
  getPartners: async () => partners,
};
