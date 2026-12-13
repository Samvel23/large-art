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
          <h1>{t("homeTitle")}</h1>
          <p className={styles.subtitle}>{t("homeSubtitle")}</p>
          <Link className={styles.heroAction} href="#what-we-do">
            {t("homeAction")} <span aria-hidden="true">↓</span>
          </Link>
        </div>
      </section>
      <section className={styles.pillars} id="what-we-do">
        <div className={styles.sectionHeading}>
          <p>{t("sectionWhatWeDo")}</p>
        </div>
        <div className={styles.grid}>
          <StudioItemCard item={photoPillar} />
          {otherPillars.map((pillar) => (
            <StudioItemCard key={pillar.id} item={pillar} />
          ))}
        </div>
      </section>
      <StudioIntro />
    </>
  );
};
