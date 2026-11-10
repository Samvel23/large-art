"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import type { IStudioItem } from "../../../types/studio";
import { StudioIntro } from "../StudioIntro/StudioIntro";
import { StudioItemCard } from "../../molecules/StudioItemCard/StudioItemCard";
import styles from "./StudioLanding.module.scss";

interface IStudioLandingProps {
  pillars: IStudioItem[];
}

export const StudioLanding = ({ pillars }: IStudioLandingProps) => {
  const { locale, t } = useTranslation();
  const [photoPillar, ...otherPillars] = pillars;

  if (!photoPillar || otherPillars.length !== 2) {
    throw new Error("The studio homepage requires exactly three pillar items.");
  }

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroImage}>
          <Image
            src={photoPillar.imageUrl}
            alt={photoPillar.imageAlt[locale]}
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>{t("homeEyebrow")}</p>
          <h1>{t("homeTitle")}</h1>
          <p className={styles.subtitle}>{t("homeSubtitle")}</p>
          <Link className={styles.heroAction} href="#what-we-do">
            {t("homeAction")} <span aria-hidden="true">↓</span>
          </Link>
        </div>
        <div className={styles.stamp} aria-hidden="true">
          LA
        </div>
      </section>
      <section className={styles.pillars} id="what-we-do">
        <div className={styles.sectionHeading}>
          <p>{t("sectionWhatWeDo")}</p>
          <span>01 — 03</span>
        </div>
        <div className={styles.grid}>
          <StudioItemCard item={photoPillar} index={0} />
          {otherPillars.map((pillar, index) => (
            <StudioItemCard
              key={pillar.id}
              item={pillar}
              index={index + 1}
              variant={index === 0 ? "blue" : "orange"}
            />
          ))}
        </div>
      </section>
      <StudioIntro />
    </>
  );
};
