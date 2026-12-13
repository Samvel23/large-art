import type {
  IDataMatrixLandingData,
  IDataMatrixRepository,
} from "../types/dataMatrix";

// TODO(backend): replace with a CMS/DB query for Data Matrix landing content
// (proof points, applications, process steps). Keep IDataMatrixRepository.
const landingData: IDataMatrixLandingData = {
  proofPoints: [
    {
      id: "formats",
      title: {
        en: "ECC 200 and GS1 formats",
        hy: "ECC 200 և GS1 ձևաչափեր",
        ru: "Форматы ECC 200 и GS1",
      },
      description: {
        en: "We prepare Data Matrix or GS1 DataMatrix codes to the specification for your order.",
        hy: "Պատրաստում ենք ECC 200 կամ GS1 DataMatrix կոդերը՝ ըստ պատվերի պահանջների։",
        ru: "Подготавливаем коды Data Matrix или GS1 DataMatrix по требованиям вашего заказа.",
      },
    },
    {
      id: "variable-data",
      title: {
        en: "One code or a unique value per item",
        hy: "Մեկ կոդ կամ յուրահատուկ կոդ յուրաքանչյուր միավորի համար",
        ru: "Один код или отдельный для каждого изделия",
      },
      description: {
        en: "Use the same code across the run or supply a list for individual labels.",
        hy: "Օգտագործեք նույն կոդը ամբողջ տպաքանակի համար կամ փոխանցեք անհատական կոդերի ցանկը։",
        ru: "Используйте один код для всего тиража или передайте список кодов для отдельных этикеток.",
      },
    },
    {
      id: "print-size",
      title: {
        en: "Size matched to the material",
        hy: "Չափը՝ ըստ նյութի",
        ru: "Размер с учётом материала",
      },
      description: {
        en: "We set module size and clear space around the code for the selected print method.",
        hy: "Կոդի մոդուլի չափը և ազատ տարածքը կարգավորում ենք ըստ տպագրության եղանակի։",
        ru: "Подбираем размер модуля и свободную зону вокруг кода для выбранного способа печати.",
      },
    },
    {
      id: "scan-check",
      title: {
        en: "Sample print and scan check",
        hy: "Նմուշի տպագրություն և սկանավորում",
        ru: "Пробная печать и проверка сканером",
      },
      description: {
        en: "We print and scan a sample so you can approve the result before the full run.",
        hy: "Տպում և սկանավորում ենք նմուշը, որպեսզի արդյունքը հաստատեք մինչև հիմնական տպաքանակը։",
        ru: "Печатаем и сканируем образец, чтобы вы подтвердили результат до выпуска всего тиража.",
      },
    },
  ],
  applications: [
    {
      id: "labels",
      title: {
        en: "Labels and stickers",
        hy: "Պիտակներ և սթիքերներ",
        ru: "Этикетки и наклейки",
      },
      description: {
        en: "Choose roll or sheet labels in paper or film, with a repeated code or variable codes.",
        hy: "Ընտրեք թղթե կամ թաղանթային պիտակներ՝ գլանափաթեթով կամ թերթերով, նույն կամ տարբեր կոդերով։",
        ru: "Выберите бумажные или плёночные этикетки в рулоне или на листе — с одинаковым или переменным кодом.",
      },
    },
    {
      id: "packaging",
      title: {
        en: "Packaging",
        hy: "Փաթեթավորում",
        ru: "Упаковка",
      },
      description: {
        en: "Place Data Matrix codes on product packaging using the agreed print process.",
        hy: "Տեղադրեք Data Matrix կոդերը ապրանքի փաթեթավորման վրա՝ համաձայնեցված տպագրության եղանակով։",
        ru: "Разместите коды Data Matrix на упаковке товара выбранным способом печати.",
      },
    },
    {
      id: "documents",
      title: {
        en: "Documents and product cards",
        hy: "Փաստաթղթեր և ապրանքի քարտեր",
        ru: "Документы и карточки товара",
      },
      description: {
        en: "Add a code to printed documents, inserts or product information cards.",
        hy: "Ավելացրեք կոդը տպագիր փաստաթղթերում, ներդիրներում կամ ապրանքի քարտերում։",
        ru: "Добавьте код в печатные документы, вкладыши или карточки товара.",
      },
    },
    {
      id: "unique-codes",
      title: {
        en: "Unique codes",
        hy: "Յուրահատուկ կոդեր",
        ru: "Уникальные коды",
      },
      description: {
        en: "Send your code list when each item needs its own value.",
        hy: "Ուղարկեք կոդերի ցանկը, եթե յուրաքանչյուր միավորին անհրաժեշտ է իր արժեքը։",
        ru: "Передайте список кодов, если для каждого изделия требуется отдельное значение.",
      },
    },
  ],
  process: [
    {
      id: "brief",
      title: {
        en: "Send the job details",
        hy: "Ուղարկեք պատվերի տվյալները",
        ru: "Передайте данные заказа",
      },
      description: {
        en: "Tell us the code format, data source, size, material and quantity.",
        hy: "Նշեք կոդի ձևաչափը, տվյալների աղբյուրը, չափը, նյութը և քանակը։",
        ru: "Укажите формат кода, источник данных, размер, материал и тираж.",
      },
    },
    {
      id: "artwork",
      title: {
        en: "Prepare the layout",
        hy: "Պատրաստում ենք մակետը",
        ru: "Готовим макет",
      },
      description: {
        en: "We prepare the codes and place them in your artwork, or create a print layout.",
        hy: "Պատրաստում ենք կոդերը և տեղադրում ձեր մակետում կամ կազմում նոր տպագրական մակետ։",
        ru: "Подготавливаем коды и размещаем их в вашем макете либо создаём макет для печати.",
      },
    },
    {
      id: "sample",
      title: {
        en: "Review a printed sample",
        hy: "Ստուգում ենք տպագիր նմուշը",
        ru: "Проверяем пробный экземпляр",
      },
      description: {
        en: "We scan the sample and share it with you for approval.",
        hy: "Սկանավորում ենք նմուշը և ուղարկում ձեզ հաստատելու համար։",
        ru: "Сканируем образец и отправляем вам на согласование.",
      },
    },
    {
      id: "production",
      title: {
        en: "Print and deliver",
        hy: "Տպագրում և հանձնում",
        ru: "Печатаем и передаём заказ",
      },
      description: {
        en: "After approval, we print the agreed quantity and prepare the order for handover.",
        hy: "Հաստատումից հետո տպում ենք համաձայնեցված քանակը և պատրաստում պատվերը։",
        ru: "После согласования печатаем утверждённый тираж и готовим заказ к выдаче.",
      },
    },
  ],
};

export const mockDataMatrixRepository: IDataMatrixRepository = {
  getLandingData: async () => Promise.resolve(landingData),
};
