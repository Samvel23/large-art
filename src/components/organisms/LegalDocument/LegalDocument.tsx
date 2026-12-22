"use client";

import Link from "next/link";
import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import { SELLER_LEGAL_NAME } from "../../../lib/sellerInfo";
import { StudioFacts } from "../../molecules/StudioFacts/StudioFacts";
import styles from "./LegalDocument.module.scss";

export type TLegalPage = "legal" | "credits";

interface ILegalLink {
  label: TTranslationKey;
  href: string;
}

interface ILegalSection {
  heading: TTranslationKey;
  paragraphs?: TTranslationKey[];
  list?: TTranslationKey[];
  links?: ILegalLink[];
  block?: "sellerDetails" | "studioFacts" | "storage";
}

interface ILegalPageCopy {
  title: TTranslationKey;
  subtitle: TTranslationKey;
  sections: ILegalSection[];
}

// Drafting date of these texts; update it whenever a legal text changes.
const LAST_UPDATED = "2026-12-22";

const pages: Record<TLegalPage, ILegalPageCopy> = {
  // Owner details and browser storage only (owner decision). The short privacy notice sits next
  // to each form's consent checkbox.
  legal: {
    title: "legalTitle",
    subtitle: "legalSubtitle",
    sections: [
      { heading: "sellerDetailsHeading", block: "sellerDetails" },
      { heading: "sellerHoursHeading", block: "studioFacts" },
      {
        heading: "sellerHowHeading",
        paragraphs: ["sellerHowBody1", "sellerHowBody2", "sellerHowBody3"],
      },
      { heading: "cookiesNoneHeading", paragraphs: ["cookiesNoneBody"] },
      { heading: "cookiesStorageHeading", paragraphs: ["cookiesStorageIntro"], block: "storage" },
      { heading: "cookiesBannerHeading", paragraphs: ["cookiesBannerBody"] },
      { heading: "cookiesLinksHeading", paragraphs: ["cookiesLinksBody"] },
    ],
  },
  credits: {
    title: "creditsTitle",
    subtitle: "creditsSubtitle",
    sections: [
      { heading: "creditsOwnHeading", paragraphs: ["creditsOwnBody"] },
      { heading: "creditsTrademarksHeading", paragraphs: ["creditsTrademarksBody"] },
      {
        heading: "creditsIconsHeading",
        paragraphs: ["creditsIconsBody"],
        links: [
          { label: "creditsIconsLink", href: "https://fontawesome.com" },
          { label: "creditsCcByLink", href: "https://creativecommons.org/licenses/by/4.0/" },
        ],
      },
      {
        heading: "creditsFontsHeading",
        paragraphs: ["creditsFontsBody"],
        links: [{ label: "creditsOflLink", href: "https://openfontlicense.org" }],
      },
      { heading: "creditsSoftwareHeading", paragraphs: ["creditsSoftwareBody"] },
    ],
  },
};

// Short names for readers; the stored keys are "large-art-locale" and "large-art-theme".
const storageRows: { name: string; purpose: TTranslationKey }[] = [
  { name: "locale", purpose: "cookiesStorageLocale" },
  { name: "theme", purpose: "cookiesStorageTheme" },
];

const SellerDetails = () => {
  const { t } = useTranslation();

  return (
    <dl className={styles.details}>
      <div>
        <dt>{t("sellerNameLabel")}</dt>
        <dd>
          <span lang="hy">{SELLER_LEGAL_NAME}</span>
          <small>{t("sellerNameNote")}</small>
        </dd>
      </div>
      <div>
        <dt>{t("sellerBrandLabel")}</dt>
        <dd>{t("brandName")}</dd>
      </div>
      <div>
        <dt>{t("sellerPlaceLabel")}</dt>
        <dd>{t("contactAddress")}</dd>
      </div>
      <div>
        <dt>{t("contactPhoneLabel")}</dt>
        <dd>
          <a href={`tel:${t("contactPhone").replaceAll(" ", "")}`}>{t("contactPhone")}</a>
        </dd>
      </div>
      <div>
        <dt>{t("contactEmailLabel")}</dt>
        <dd>
          <a href={`mailto:${t("contactEmail")}`}>{t("contactEmail")}</a>
        </dd>
      </div>
    </dl>
  );
};

const StorageTable = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{t("cookiesStorageName")}</th>
            <th scope="col">{t("cookiesStoragePurpose")}</th>
            <th scope="col">{t("cookiesStorageDuration")}</th>
          </tr>
        </thead>
        <tbody>
          {storageRows.map((row) => (
            <tr key={row.name}>
              <td>
                <code>{row.name}</code>
              </td>
              <td>{t(row.purpose)}</td>
              <td>{t("cookiesStorageUntilCleared")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const blocks = {
  sellerDetails: SellerDetails,
  studioFacts: StudioFacts,
  storage: StorageTable,
};

interface ILegalDocumentProps {
  page: TLegalPage;
}

export const LegalDocument = ({ page }: ILegalDocumentProps) => {
  const { t } = useTranslation();
  const copy = pages[page];

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>{t(copy.title)}</h1>
          <p className={styles.subtitle}>{t(copy.subtitle)}</p>
        </div>
      </section>
      <article className={styles.body}>
        <div className={styles.meta}>
          <p className={styles.updated}>
            {t("legalUpdated")} <time dateTime={LAST_UPDATED}>{LAST_UPDATED}</time>
          </p>
        </div>
        {copy.sections.map((section) => {
          const Block = section.block ? blocks[section.block] : null;
          return (
            <section className={styles.section} key={section.heading}>
              <h2>{t(section.heading)}</h2>
              {section.paragraphs?.map((key) => (
                <p key={key}>{t(key)}</p>
              ))}
              {section.list ? (
                <ul>
                  {section.list.map((key) => (
                    <li key={key}>{t(key)}</li>
                  ))}
                </ul>
              ) : null}
              {Block ? <Block /> : null}
              {section.links ? (
                <ul className={styles.links}>
                  {section.links.map((link) => (
                    <li key={link.href}>
                      {link.href.startsWith("/") ? (
                        <Link href={link.href}>{t(link.label)}</Link>
                      ) : (
                        <a href={link.href} target="_blank" rel="noopener noreferrer">
                          {t(link.label)}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          );
        })}
      </article>
    </>
  );
};
