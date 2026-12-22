"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import type { IStudioPartner } from "../../../types/studio";
import { MotionToggle } from "../../molecules/MotionToggle/MotionToggle";
import styles from "./StudioPartners.module.scss";

interface IStudioPartnersProps {
  partners: IStudioPartner[];
}

// Russian needs one/few/many ("1 год", "4 года", "7 лет"); en/hy only use one/other.
const yearKeys: Record<Intl.LDMLPluralRule, TTranslationKey> = {
  zero: "partnerYearsOther",
  one: "partnerYearsOne",
  two: "partnerYearsOther",
  few: "partnerYearsFew",
  many: "partnerYearsMany",
  other: "partnerYearsOther",
};

export const StudioPartners = ({ partners }: IStudioPartnersProps) => {
  const { locale, t } = useTranslation();
  const pluralRules = new Intl.PluralRules(locale);
  const [paused, setPaused] = useState(false);

  const describe = (partner: IStudioPartner): string =>
    partner.partnerYears === null
      ? t("partnerOfficial")
      : t(yearKeys[pluralRules.select(partner.partnerYears)]).replace(
          "{count}",
          String(partner.partnerYears),
        );

  return (
    <section className={styles.section} aria-labelledby="partners-title">
      <div className={styles.sectionHeading}>
        <h2 id="partners-title">{t("partnersTitle")}</h2>
        <MotionToggle
          paused={paused}
          onToggle={() => setPaused((value) => !value)}
          label={t("partnersTitle")}
        />
      </div>
      {/* Three copies loop seamlessly on any screen width; only the first is read out. */}
      <div className={styles.marquee} data-paused={paused ? "" : undefined}>
        <div className={styles.track}>
          {[0, 1, 2].map((copy) => (
            <ul className={styles.list} key={copy} aria-hidden={copy > 0 ? true : undefined}>
              {partners.map((partner) => (
                <li className={styles.card} key={partner.id}>
                  <div className={styles.logo}>
                    <Image
                      src={partner.logoUrl}
                      alt={copy > 0 ? "" : t("partnerLogoAlt").replace("{name}", partner.name)}
                      fill
                      sizes="280px"
                    />
                  </div>
                  <div className={styles.body}>
                    <h3>{partner.name}</h3>
                    <p>{describe(partner)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
};
