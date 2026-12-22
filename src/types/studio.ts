export type TLocale = "en" | "hy" | "ru";

export type TStudioPage =
  | "home"
  | "photo-video"
  | "design-print"
  | "store"
  | "services"
  | "contacts";

export type TLocalizedText = Readonly<Record<TLocale, string>>;

export interface IStudioItem {
  id: string;
  title: TLocalizedText;
  description: TLocalizedText;
  imageUrl: string;
  imageAlt: TLocalizedText;
  category: "photo" | "design" | "store" | "service";
  price?: string;
  href?: string;
}

export interface IStudioPartner {
  id: string;
  name: string;
  logoUrl: string;
  /** Years of partnership; null marks the official partner. */
  partnerYears: number | null;
}

export interface IStudioPageData {
  pillars: IStudioItem[];
  items: IStudioItem[];
  partners: IStudioPartner[];
}

export interface IStudioRepository {
  getItems: () => Promise<IStudioItem[]>;
  getPartners: () => Promise<IStudioPartner[]>;
}

export interface IInquiry {
  name: string;
  email: string;
  phone: string;
  message: string;
  topic?: string;
  company?: string;
  consent?: boolean;
  /** Honeypot field: hidden from people, so any value marks a bot. */
  website?: string;
  attachmentNames?: string[];
  attachmentSizes?: number[];
  attachments?: IInquiryAttachment[];
}

export interface IInquiryPayload {
  name: string;
  email: string;
  phone: string;
  message: string;
  topic: string;
  consent: boolean;
  website: string;
}

export interface IInquiryAttachment {
  name: string;
  type: string;
  size: number;
  data: ArrayBuffer;
}

export interface IInquiryRepository {
  create: (inquiry: IInquiry) => Promise<void>;
}
