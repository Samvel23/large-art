"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import type { IStudioPageData, TStudioPage } from "../../../types/studio";
import { StateMessage } from "../../molecules/StateMessage/StateMessage";
import { StudioItemCard } from "../../molecules/StudioItemCard/StudioItemCard";
import { ContactDetails } from "../ContactDetails/ContactDetails";
import { InquiryForm } from "../InquiryForm/InquiryForm";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StudioPageContent.module.scss";

type TContentPage = Exclude<TStudioPage, "home">;

interface IPageCopyKeys {
  title: TTranslationKey;
  subtitle: TTranslationKey;
}

interface IStudioPageContentProps {
  route: TContentPage;
  data: IStudioPageData;
  catalog?: ReactNode;
}

const pageCopy: Record<TContentPage, IPageCopyKeys> = {
  "photo-video": {
    title: "photoTitle",
    subtitle: "photoSubtitle",
  },
  "design-print": {
    title: "designTitle",
    subtitle: "designSubtitle",
  },
  store: {
    title: "storeTitle",
    subtitle: "storeSubtitle",
  },
  services: {
    title: "servicesTitle",
    subtitle: "servicesSubtitle",
  },
  contacts: {
    title: "contactsTitle",
    subtitle: "contactsSubtitle",
  },
};

export const StudioPageContent = ({
  route,
  data,
  catalog,
}: IStudioPageContentProps) => {
  const { t } = useTranslation();
  const copy = pageCopy[route];
  const isContactPage = route === "contacts";
  const isStorePage = route === "store";

  let listing: ReactNode;
  if (isStorePage && catalog) {
    listing = catalog;
  } else if (data.items.length === 0) {
    listing = (
      <StateMessage
        tone="empty"
        title={t("stateEmptyTitle")}
        body={t("stateEmptyBody")}
        action={<Link href="/contacts#inquiry">{t("stateEmptyAction")}</Link>}
      />
    );
  } else {
    listing = (
      <div className={`${styles.grid} ${isStorePage ? styles.products : ""}`}>
        {data.items.map((item) => (
          <StudioItemCard key={item.id} item={item} product={isStorePage} />
        ))}
      </div>
    );
  }

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>{t(copy.title)}</h1>
          <p className={styles.subtitle}>{t(copy.subtitle)}</p>
          {isContactPage ? (
            <a className={styles.heroAction} href="#inquiry">
              {t("formSubmit")} <Icon name="arrowDown" />
            </a>
          ) : null}
        </div>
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
            <Link href="/contacts">
              {t("navContacts")} <Icon name="arrowRight" />
            </Link>
          </div>
          {listing}
        </section>
      )}
    </>
  );
};
