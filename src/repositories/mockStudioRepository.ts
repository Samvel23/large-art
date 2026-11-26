import type { IStudioItem, IStudioRepository } from "../types/studio";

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
      hy: "Լուսանկարահանում, տեսանյութերի արտադրություն և մոնտաժ՝ նախագծերի համար։",
      ru: "Фотосъёмка, видеопроизводство и монтаж для проектов.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1400&q=85",
    imageAlt: {
      en: "Illustrative image for photo and video production",
      hy: "Լուսանկարահանման և տեսանյութերի արտադրության պատկեր",
      ru: "Иллюстрация к услугам фото- и видеопроизводства",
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
      hy: "Գրաֆիկ դիզայն, փաթեթավորում և տպագիր նյութեր։",
      ru: "Графический дизайн, упаковка и печатная продукция.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1400&q=85",
    imageAlt: {
      en: "Illustrative image for graphic design and printing",
      hy: "Գրաֆիկ դիզայնի և տպագրության պատկեր",
      ru: "Иллюстрация к графическому дизайну и печати",
    },
    href: "/design-print",
  },
  {
    id: "studio-store-pillar",
    category: "store",
    title: {
      en: "Studio Store",
      hy: "Ստուդիայի խանութ",
      ru: "Магазин студии",
    },
    description: {
      en: "Books, stationery, games and gift boxes available from our showroom.",
      hy: "Գրքեր, գրենական պիտույքներ, խաղեր և նվերների տուփեր՝ մեր ցուցասրահում։",
      ru: "Книги, канцелярия, игры и подарочные наборы в нашем шоуруме.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1400&q=85",
    imageAlt: {
      en: "Illustrative image for the studio store and showroom",
      hy: "Ստուդիայի խանութի և ցուցասրահի պատկեր",
      ru: "Иллюстрация к магазину и шоуруму студии",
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
      hy: "Ապրանքների և ստուդիական նախագծերի լուսանկարում։",
      ru: "Фотосъёмка товаров и проектов студии.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for photography services",
      hy: "Լուսանկարահանման ծառայությունների պատկեր",
      ru: "Иллюстрация к услугам фотосъёмки",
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
    imageUrl:
      "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for video production",
      hy: "Տեսանյութերի արտադրության պատկեր",
      ru: "Иллюстрация к видеопроизводству",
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
      hy: "Կադրերի մոնտաժ և ամբողջական տեսանյութի պատրաստում։",
      ru: "Монтаж материала и сборка готового видео.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for video editing",
      hy: "Տեսամոնտաժի պատկեր",
      ru: "Иллюстрация к видеомонтажу",
    },
  },
  {
    id: "visual-identity",
    category: "design",
    title: {
      en: "Graphic design",
      hy: "Գրաֆիկ դիզայն",
      ru: "Графический дизайн",
    },
    description: {
      en: "Design for printed materials, product labels and other studio projects.",
      hy: "Դիզայն տպագիր նյութերի, ապրանքի պիտակների և ստուդիական այլ նախագծերի համար։",
      ru: "Дизайн печатных материалов, этикеток и других проектов студии.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for graphic design services",
      hy: "Գրաֆիկ դիզայնի ծառայությունների պատկեր",
      ru: "Иллюстрация к услугам графического дизайна",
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
      hy: "Նշիր տպագրության ձևաչափը, նյութը և քանակը։",
      ru: "Укажите формат, материал и тираж печатного заказа.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for print services",
      hy: "Տպագրական ծառայությունների պատկեր",
      ru: "Иллюстрация к услугам печати",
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
      hy: "Փաթեթավորում և պիտակներ՝ ապրանքի ու տպագրության պահանջներին համապատասխան։",
      ru: "Упаковка и этикетки с учётом товара и требований к печати.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for packaging and labels",
      hy: "Փաթեթավորման և պիտակների պատկեր",
      ru: "Иллюстрация к упаковке и этикеткам",
    },
  },
  {
    id: "gift-box",
    category: "store",
    title: {
      en: "Studio gift boxes",
      hy: "Ստուդիական նվերների տուփեր",
      ru: "Подарочные наборы студии",
    },
    description: {
      en: "Ask the showroom about the gift box options currently available.",
      hy: "Ճշտիր ցուցասրահում՝ այս պահին ինչ նվերների տուփեր կան։",
      ru: "Уточните в шоуруме, какие подарочные наборы доступны сейчас.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for studio gift boxes",
      hy: "Ստուդիական նվերների տուփերի պատկեր",
      ru: "Иллюстрация к подарочным наборам студии",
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
      hy: "Ճշտիր ցուցասրահում՝ այս պահին ինչ գրքեր կան խանութում։",
      ru: "Уточните в шоуруме, какие книги сейчас есть в продаже.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for books in the studio store",
      hy: "Ստուդիայի խանութի գրքերի պատկեր",
      ru: "Иллюстрация к книгам в магазине студии",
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
      hy: "Ճշտիր ցուցասրահում՝ այս պահին ինչ գրենական պիտույքներ կան խանութում։",
      ru: "Уточните в шоуруме, какие канцелярские товары сейчас есть в продаже.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for stationery in the studio store",
      hy: "Ստուդիայի խանութի գրենական պիտույքների պատկեր",
      ru: "Иллюстрация к канцелярским товарам в магазине студии",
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
      hy: "Ճշտիր ցուցասրահում՝ այս պահին ինչ խաղեր կան խանութում։",
      ru: "Уточните в шоуруме, какие игры сейчас есть в продаже.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for games in the studio store",
      hy: "Ստուդիայի խանութի խաղերի պատկեր",
      ru: "Иллюстрация к играм в магазине студии",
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
      hy: "Ինտերիերի դիզայն և տարածքի ձևավորում՝ քո նախագծի համար։",
      ru: "Дизайн интерьера и оформление пространства для вашего проекта.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for interior design services",
      hy: "Ինտերիերի դիզայնի ծառայությունների պատկեր",
      ru: "Иллюстрация к услугам дизайна интерьера",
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
      hy: "Քննարկիր կայքի նախագիծը ստուդիայի թիմի հետ։",
      ru: "Обсудите проект сайта с командой студии.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
    en: "Illustrative image for website creation services",
    hy: "Կայքերի պատրաստման ծառայությունների պատկեր",
    ru: "Иллюстрация к услугам создания сайтов",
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
      hy: "Հարցրու տպագիր փաստաթղթերի և նյութերի վերջնամշակման տարբերակների մասին։",
      ru: "Уточните варианты обработки печатных документов и материалов.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for lamination and binding",
      hy: "Լամինացման և կազմարարության պատկեր",
      ru: "Иллюстрация к ламинации и переплёту",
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
      hy: "Տպագիր կրծքանշաններ և բեյջեր՝ թիմերի ու կազմակերպությունների համար։",
      ru: "Печатные значки и бейджи для команд и организаций.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for printed badges",
      hy: "Տպագիր կրծքանշանների պատկեր",
      ru: "Иллюстрация к печатным значкам",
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
      hy: "Լուսանկարահանում, տեսանկարահանում և մոնտաժ՝ քո նախագծի համար։",
      ru: "Фотосъёмка, видеосъёмка и монтаж для вашего проекта.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for photo and video production",
      hy: "Լուսանկարահանման և տեսանյութերի արտադրության պատկեր",
      ru: "Иллюстрация к фото- и видеопроизводству",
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
      hy: "Հարցրու պատուհանների և ապակե մակերեսների թաղանթապատման տարբերակների մասին։",
      ru: "Уточните варианты оклейки окон и стеклянных поверхностей плёнкой.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for window film services",
      hy: "Ապակիների թաղանթապատման ծառայությունների պատկեր",
      ru: "Иллюстрация к услугам оклейки стекла плёнкой",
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
      hy: "Կապվիր մեզ հետ՝ ստուդիայի հասանելի դասընթացների մասին տեղեկանալու համար։",
      ru: "Свяжитесь с нами, чтобы узнать о доступных курсах студии.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for studio training courses",
      hy: "Ստուդիայի դասընթացների պատկեր",
      ru: "Иллюстрация к обучающим курсам студии",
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
      hy: "Հարցրու նախագծի կամ փաթեթավորման համար տպագիր ժապավենների մասին։",
      ru: "Уточните возможность печати на лентах для проекта или упаковки.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Illustrative image for ribbon printing",
      hy: "Ժապավենների տպագրության պատկեր",
      ru: "Иллюстрация к печати на лентах",
    },
  },
];

export const mockStudioRepository: IStudioRepository = {
  getItems: async () => Promise.resolve(items),
};
