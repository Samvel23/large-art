"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import type { IDataMatrixLandingData } from "../../../types/dataMatrix";
import { InquiryForm } from "../InquiryForm/InquiryForm";
import { SiteFooter } from "../SiteFooter/SiteFooter";
import { SiteHeader } from "../SiteHeader/SiteHeader";
import styles from "./DataMatrixLanding.module.scss";

interface IDataMatrixLandingProps {
  data: IDataMatrixLandingData;
}

export const DataMatrixLanding = ({ data }: IDataMatrixLandingProps) => {
  const { locale, t } = useTranslation();

  return (
    <div className={styles.page} id="top">
      <SiteHeader />
      <main>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>{t("dataMatrixEyebrow")}</p>
            <h1>{t("dataMatrixTitle")}</h1>
            <p className={styles.lead}>{t("dataMatrixLead")}</p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryAction} href="#quote">
                {t("dataMatrixPrimaryCta")}
                <span aria-hidden="true">↗</span>
              </Link>
              <Link className={styles.textAction} href="#process">
                {t("dataMatrixSecondaryCta")}
                <span aria-hidden="true">↓</span>
              </Link>
            </div>
            <p className={styles.trustLine}>
              {t("dataMatrixTrustLine")}
            </p>
          </div>
          <div className={styles.visualWrap}>
            <figure className={styles.codeCard}>
              <div className={styles.codeFrame}>
                <Image
                  className={styles.scanCode}
                  src="/datam.png"
                  alt={t("dataMatrixCodeAlt")}
                  width={295}
                  height={298}
                  unoptimized
                  priority
                />
              </div>
              <figcaption className={styles.codeDetails}>
                <strong>{t("dataMatrixVisualTitle")}</strong>
                <p>{t("dataMatrixVisualDescription")}</p>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className={styles.applications} id="applications">
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionKicker}>01 / {t("dataMatrixSectionApplications")}</p>
              <h2>{t("dataMatrixApplicationsTitle")}</h2>
            </div>
            <p>{t("dataMatrixApplicationsIntro")}</p>
          </div>
          <div className={styles.applicationGrid}>
            {data.applications.map((application, index) => (
              <article className={styles.applicationCard} key={application.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{application.title[locale]}</h3>
                <p>{application.description[locale]}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.quality} id="quality">
          <div className={styles.sectionIntro}>
            <p className={styles.sectionKicker}>02 / {t("dataMatrixSectionQuality")}</p>
            <h2>{t("dataMatrixQualityTitle")}</h2>
            <p>{t("dataMatrixQualityIntro")}</p>
          </div>
          <div className={styles.qualityGrid}>
            {data.proofPoints.map((point, index) => (
              <article className={styles.qualityCard} key={point.id}>
                <span>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{point.title[locale]}</h3>
                <p>{point.description[locale]}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.process} id="process">
          <div className={styles.processHeading}>
            <p className={styles.sectionKicker}>03 / {t("dataMatrixSectionProcess")}</p>
            <h2>{t("dataMatrixStepsTitle")}</h2>
          </div>
          <div className={styles.processGrid}>
            {data.process.map((step, index) => (
              <article className={styles.processStep} key={step.id}>
                <span className={styles.processNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{step.title[locale]}</h3>
                <p>{step.description[locale]}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.quote} id="quote">
          <div className={styles.quoteIntro}>
            <p className={styles.sectionKicker}>04 / {t("dataMatrixSectionStart")}</p>
            <h2>{t("dataMatrixFormTitle")}</h2>
            <p>{t("dataMatrixFormIntro")}</p>
            <div className={styles.quoteChecklist}>
              <h3>{t("dataMatrixQuoteChecklistTitle")}</h3>
              <ul>
                <li>{t("dataMatrixQuoteItemFormat")}</li>
                <li>{t("dataMatrixQuoteItemQuantity")}</li>
                <li>{t("dataMatrixQuoteItemSize")}</li>
                <li>{t("dataMatrixQuoteItemMaterial")}</li>
                <li>{t("dataMatrixQuoteItemFile")}</li>
              </ul>
            </div>
          </div>
          <InquiryForm
            topic="data-matrix-printing"
            titleKey="dataMatrixFormTitle"
            submitKey="dataMatrixFormSubmit"
            successKey="dataMatrixAfterSubmit"
            messageKey="dataMatrixFormMessage"
            variant="data-matrix"
          />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};
