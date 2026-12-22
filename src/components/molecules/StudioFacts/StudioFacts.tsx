"use client";

import { useId } from "react";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { OPENING_HOURS, PAYMENT_METHODS } from "../../../lib/sellerInfo";
import styles from "./StudioFacts.module.scss";

interface IStudioFactsProps {
  /** Heading level of the two card titles, so the block fits the page outline. */
  headingLevel?: "h2" | "h3";
}

/** Opening hours and payment methods: two neutral cards, used in About and on /seller. */
export const StudioFacts = ({ headingLevel = "h3" }: IStudioFactsProps) => {
  const { t } = useTranslation();
  const Heading = headingLevel;
  const id = useId();

  return (
    <div className={styles.facts}>
      <section className={styles.card} aria-labelledby={`${id}-hours`}>
        <Heading id={`${id}-hours`}>{t("hoursTitle")}</Heading>
        <dl className={styles.hours}>
          {OPENING_HOURS.map((row) => (
            <div key={row.days}>
              <dt>{t(row.days)}</dt>
              <dd>
                <span className={styles.time}>{row.time}</span>
                {row.breakTime ? (
                  <span className={styles.break}>
                    {t("hoursBreak")} {row.breakTime}
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={styles.card} aria-labelledby={`${id}-payment`}>
        <Heading id={`${id}-payment`}>{t("paymentTitle")}</Heading>
        <ul className={styles.payments}>
          {PAYMENT_METHODS.map((method) => (
            <li key={method}>{t(method)}</li>
          ))}
        </ul>
        <p className={styles.note}>{t("paymentNote")}</p>
      </section>
    </div>
  );
};
