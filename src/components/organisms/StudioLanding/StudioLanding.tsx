"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { useReveal, useScrollProgress } from "../../../lib/motion";
import { MarqueeBand } from "../../molecules/MarqueeBand/MarqueeBand";
import type { IStudioItem, IStudioPartner } from "../../../types/studio";
import { StudioAbout } from "../StudioAbout/StudioAbout";
import { StudioPartners } from "../StudioPartners/StudioPartners";
import { StudioIntro } from "../StudioIntro/StudioIntro";
import { StudioItemCard } from "../../molecules/StudioItemCard/StudioItemCard";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StudioLanding.module.scss";

interface IStudioLandingProps {
  pillars: IStudioItem[];
  partners: IStudioPartner[];
}

export const StudioLanding = ({ pillars, partners }: IStudioLandingProps) => {
  const { t } = useTranslation();
  const [photoPillar, ...otherPillars] = pillars;
  const heroRef = useScrollProgress<HTMLElement>("exit");
  const gridRef = useReveal<HTMLDivElement>({ threshold: 0.15 });

  if (!photoPillar || otherPillars.length !== 2) {
    throw new Error("The studio homepage requires exactly three pillar items.");
  }

  return (
    <>
      <section className={styles.hero} ref={heroRef}>
        <div className={styles.heroImage}>
          <Image src="/images/storefront.jpg" alt={t("homeHeroImageAlt")} fill priority sizes="100vw" />
        </div>
        <div className={styles.heroContent}>
          <h1>
            {t("homeTitle")
              .split("\n")
              .map((line, index) => (
                <span className={styles.line} key={line} style={{ "--line": index } as CSSProperties}>
                  <span>{line}</span>
                </span>
              ))}
          </h1>
          <p className={styles.subtitle}>{t("homeSubtitle")}</p>
          <div className={styles.heroActions}>
            <Link className={styles.heroAction} href="#what-we-do">
              {t("homeAction")} <Icon name="arrowDown" />
            </Link>
            <Link className={styles.heroSecondary} href="/contacts">
              {t("navContacts")} <Icon name="arrowRight" />
            </Link>
          </div>
        </div>
      </section>
      <MarqueeBand />
      <section className={styles.pillars} id="what-we-do">
        <div className={styles.sectionHeading}>
          <p>{t("sectionWhatWeDo")}</p>
        </div>
        <div className={styles.grid} ref={gridRef}>
          <StudioItemCard item={photoPillar} />
          {otherPillars.map((pillar) => (
            <StudioItemCard key={pillar.id} item={pillar} />
          ))}
        </div>
      </section>
      <StudioAbout />
      {partners.length > 0 ? <StudioPartners partners={partners} /> : null}
      <StudioIntro />
    </>
  );
};
