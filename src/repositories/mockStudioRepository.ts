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
      en: "Video content, photography and montage for people with something to say.",
      hy: "Տեսանյութեր, լուսանկարչություն և մոնտաժ նրանց համար, ովքեր ասելիք ունեն։",
      ru: "Видеоконтент, фотография и монтаж для тех, кому есть что сказать.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1400&q=85",
    imageAlt: {
      en: "Camera filming a creative production",
      hy: "Տեսախցիկը ստեղծարար նկարահանման ժամանակ",
      ru: "Камера на творочной видеосъёмке",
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
      en: "Clear ideas, bold graphic design and quality printing that gets noticed.",
      hy: "Հստակ գաղափարներ, համարձակ գրաֆիկ դիզայն և որակյալ տպագրություն։",
      ru: "Ясные идеи, смелый графический дизайн и качественная печать.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1400&q=85",
    imageAlt: {
      en: "Colorful graphic design work laid out on a desk",
      hy: "Գունավոր գրաֆիկ դիզայնի աշխատանքներ սեղանին",
      ru: "Яркие графические работы на столе",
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
      en: "Gift boxes, studio-made objects and small things worth taking home.",
      hy: "Նվերների տուփեր, ստուդիայում ստեղծված իրեր և փոքրիկ բաներ՝ տուն տանելու համար։",
      ru: "Подарочные наборы, вещи ручной работы и приятные мелочи для дома.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1400&q=85",
    imageAlt: {
      en: "Thoughtfully arranged studio gift objects",
      hy: "Խնամքով դասավորված ստուդիական նվերներ",
      ru: "Подарочные вещи, аккуратно разложенные в студии",
    },
    href: "/store",
  },
  {
    id: "brand-photography",
    category: "photo",
    title: {
      en: "Brand photography",
      hy: "Բրենդի լուսանկարչություն",
      ru: "Съёмка для брендов",
    },
    description: {
      en: "Product and campaign photography with a clear visual direction.",
      hy: "Ապրանքների և արշավների լուսանկարում՝ հստակ տեսողական ուղղությամբ։",
      ru: "Предметная и рекламная съёмка с чётким визуальным направлением.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Photographer working with a camera in the studio",
      hy: "Լուսանկարիչը տեսախցիկով աշխատում է ստուդիայում",
      ru: "Фотограф работает с камерой в студии",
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
      en: "Concept, filming, sound and editing for stories worth watching.",
      hy: "Գաղափար, նկարահանում, ձայն և մոնտաժ՝ դիտարժան պատմությունների համար։",
      ru: "Идея, съёмка, звук и монтаж историй, которые хочется смотреть.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Video production camera and equipment",
      hy: "Տեսանկարահանման տեսախցիկ և սարքավորումներ",
      ru: "Камера и оборудование для видеосъёмки",
    },
  },
  {
    id: "motion-editing",
    category: "photo",
    title: {
      en: "Montage & motion",
      hy: "Մոնտաժ և շարժապատկեր",
      ru: "Монтаж и анимация",
    },
    description: {
      en: "Editing, color and motion graphics that give your footage a pulse.",
      hy: "Մոնտաժ, գունային մշակում և շարժապատկեր՝ կադրերին շունչ տալու համար։",
      ru: "Монтаж, цветокоррекция и анимация, которые оживят ваши кадры.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Video editing workspace with a large display",
      hy: "Տեսամոնտաժի աշխատատեղ մեծ էկրանով",
      ru: "Рабочее место для монтажа с большим экраном",
    },
  },
  {
    id: "visual-identity",
    category: "design",
    title: {
      en: "Visual identity",
      hy: "Տեսողական ինքնություն",
      ru: "Визуальная айдентика",
    },
    description: {
      en: "A distinctive logo system and visual language built around your story.",
      hy: "Տարբերվող լոգո և տեսողական լեզու՝ քո պատմության հիման վրա։",
      ru: "Узнаваемая система логотипа и визуальный язык на основе вашей истории.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Colorful visual identity and brand design in progress",
      hy: "Գունավոր բրենդի դիզայնի ընթացիկ աշխատանք",
      ru: "Создание яркой визуальной айдентики бренда",
    },
  },
  {
    id: "print-workshop",
    category: "design",
    title: {
      en: "Print workshop",
      hy: "Տպագրական արտադրամաս",
      ru: "Печатная мастерская",
    },
    description: {
      en: "Business cards, posters, packaging and custom print runs.",
      hy: "Այցեքարտեր, պաստառներ, փաթեթավորում և անհատական տպաքանակներ։",
      ru: "Визитки, постеры, упаковка и печать по индивидуальному заказу.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Printed paper pieces and design materials",
      hy: "Տպագիր նյութեր և դիզայնի թղթեր",
      ru: "Печатные материалы и образцы дизайна",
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
      en: "Packaging that protects the product and makes the first impression count.",
      hy: "Փաթեթավորում, որը պաշտպանում է ապրանքը և ստեղծում առաջին տպավորությունը։",
      ru: "Упаковка, которая защищает продукт и создаёт первое впечатление.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "A finished product package in a colorful setting",
      hy: "Պատրաստի ապրանքի փաթեթավորում՝ գունավոր միջավայրում",
      ru: "Готовая упаковка продукта в ярком оформлении",
    },
  },
  {
    id: "gift-box",
    category: "store",
    title: {
      en: "The good day box",
      hy: "Լավ օրվա տուփ",
      ru: "Набор «Хороший день»",
    },
    description: {
      en: "A ready-to-give collection of studio favorites.",
      hy: "Ստուդիայի սիրելի իրերի պատրաստի նվերային հավաքածու։",
      ru: "Подарочный набор из любимых вещей нашей студии.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "A curated gift box with creative studio goods",
      hy: "Նվերների տուփ՝ ստեղծարար ստուդիական իրերով",
      ru: "Подарочный набор с творческими вещами студии",
    },
    price: "֏ 12,000",
  },
  {
    id: "studio-notebook",
    category: "store",
    title: {
      en: "Daily ideas notebook",
      hy: "Ամենօրյա գաղափարների տետր",
      ru: "Блокнот для идей",
    },
    description: {
      en: "A sturdy, lay-flat notebook for plans, sketches and lists.",
      hy: "Հարմար տետր՝ պլանների, էսքիզների ու ցուցակների համար։",
      ru: "Надёжный блокнот для планов, эскизов и списков.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "A notebook and pencil on a creative desk",
      hy: "Տետր և մատիտ ստեղծարար սեղանին",
      ru: "Блокнот и карандаш на рабочем столе",
    },
    price: "֏ 4,500",
  },
  {
    id: "art-print-set",
    category: "store",
    title: {
      en: "Yerevan print set",
      hy: "Երևանյան բացիկների հավաքածու",
      ru: "Набор открыток «Ереван»",
    },
    description: {
      en: "Four illustrated postcards made in the studio.",
      hy: "Ստուդիայում ստեղծված չորս պատկերազարդ բացիկ։",
      ru: "Четыре иллюстрированные открытки, созданные в студии.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Colorful illustrated art prints",
      hy: "Գունավոր պատկերազարդ տպագրություններ",
      ru: "Яркие иллюстрированные принты",
    },
    price: "֏ 3,000",
  },
  {
    id: "studio-tote",
    category: "store",
    title: {
      en: "Everyday tote",
      hy: "Ամենօրյա պայուսակ",
      ru: "Сумка на каждый день",
    },
    description: {
      en: "A reusable cotton carry-all with a studio-made graphic.",
      hy: "Բազմակի օգտագործման բամբակյա պայուսակ՝ ստուդիական պատկերով։",
      ru: "Хлопковая сумка с авторской графикой нашей студии.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "A canvas tote bag ready for everyday use",
      hy: "Կտորե պայուսակ ամենօրյա օգտագործման համար",
      ru: "Холщовая сумка для повседневного использования",
    },
    price: "֏ 6,000",
  },
  {
    id: "creative-direction",
    category: "service",
    title: {
      en: "Creative direction",
      hy: "Ստեղծարար ուղղորդում",
      ru: "Креативное направление",
    },
    description: {
      en: "We help define the idea, look and feel before production begins.",
      hy: "Օգնում ենք հստակեցնել գաղափարը, տեսքն ու զգացողությունը՝ մինչև արտադրությունը։",
      ru: "Помогаем определить идею, образ и настроение до начала производства.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "Creative notes and early ideas on a work table",
      hy: "Ստեղծարար նշումներ և նախնական գաղափարներ սեղանին",
      ru: "Творческие заметки и первые идеи на рабочем столе",
    },
  },
  {
    id: "studio-rental",
    category: "service",
    title: {
      en: "Studio & equipment hire",
      hy: "Ստուդիայի և սարքավորումների վարձույթ",
      ru: "Аренда студии и оборудования",
    },
    description: {
      en: "A flexible space and production kit for your next shoot.",
      hy: "Ճկուն տարածք և սարքավորումներ՝ հաջորդ նկարահանման համար։",
      ru: "Гибкое пространство и оборудование для вашей следующей съёмки.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
    imageAlt: {
      en: "A bright creative studio workspace",
      hy: "Լուսավոր ստեղծարար ստուդիայի աշխատանքային տարածք",
      ru: "Светлое рабочее пространство творческой студии",
    },
  },
];

export const mockStudioRepository: IStudioRepository = {
  getItems: async () => Promise.resolve(items),
};
