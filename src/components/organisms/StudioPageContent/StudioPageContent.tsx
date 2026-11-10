"use client";

import Link from "next/link";
import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import type { IStudioPageData, TStudioPage } from "../../../types/studio";
import { StudioItemCard } from "../../molecules/StudioItemCard/StudioItemCard";
import { ContactDetails } from "../ContactDetails/ContactDetails";
import { InquiryForm } from "../InquiryForm/InquiryForm";
import styles from "./StudioPageContent.module.scss";

type TContentPage = Exclude<TStudioPage, "home">;

interface IPageCopyKeys {
  eyebrow: TTranslationKey;
  title: TTranslationKey;
  subtitle: TTranslationKey;
}

interface IStudioPageContentProps {
  route: TContentPage;
  data: IStudioPageData;
}

const pageCopy: Record<TContentPage, IPageCopyKeys> = {
  "photo-video": {
    eyebrow: "photoEyebrow",
    title: "photoTitle",
    subtitle: "photoSubtitle",
  },
  "design-print": {
    eyebrow: "designEyebrow",
    title: "designTitle",
    subtitle: "designSubtitle",
  },
  store: {
    eyebrow: "storeEyebrow",
    title: "storeTitle",
    subtitle: "storeSubtitle",
  },
  services: {
    eyebrow: "servicesEyebrow",
    title: "servicesTitle",
    subtitle: "servicesSubtitle",
  },
  contacts: {
    eyebrow: "contactsEyebrow",
    title: "contactsTitle",
    subtitle: "contactsSubtitle",
  },
};

export const StudioPageContent = ({
  route,
  data,
}: IStudioPageContentProps) => {
  const { t } = useTranslation();
  const copy = pageCopy[route];
  const isContactPage = route === "contacts";
  const isStorePage = route === "store";

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>{t(copy.eyebrow)}</p>
          <h1>{t(copy.title)}</h1>
          <p className={styles.subtitle}>{t(copy.subtitle)}</p>
          {isContactPage ? (
            <a className={styles.heroAction} href="#inquiry">
              {t("formSubmit")} <span aria-hidden="true">↓</span>
            </a>
          ) : null}
        </div>
        <span className={styles.bigMark} aria-hidden="true">LA</span>
      </section>
      {isContactPage ? (
        <section className={styles.contactSection}>
          <ContactDetails />
          <InquiryForm />
        </section>
      ) : (
        <section className={styles.listing}>
          <div className={styles.sectionHeading}>
            <h2>{isStorePage ? t("sectionShop") : t("sectionWhatWeDo")}</h2>
            <Link href="/contacts">{t("navContacts")} <span aria-hidden="true">↗</span></Link>
          </div>
          <div className={`${styles.grid} ${isStorePage ? styles.products : ""}`}>
            {data.items.map((item, index) => (
              <StudioItemCard
                key={item.id}
                item={item}
                index={index}
                product={isStorePage}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
};
