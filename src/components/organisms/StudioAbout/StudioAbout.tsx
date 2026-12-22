"use client";

import { Fragment, type CSSProperties } from "react";
import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import { useReveal, useScrollProgress } from "../../../lib/motion";
import { StudioFacts } from "../../molecules/StudioFacts/StudioFacts";
import styles from "./StudioAbout.module.scss";

interface IStudioStat {
  value: number;
  suffix: string;
  label: TTranslationKey;
}

// Figures as published on largeart.org (2026-12), confirmed by the owner. The last tile follows
// the real opening hours (src/lib/sellerInfo.ts): open every day, not around the clock.
const stats: IStudioStat[] = [
  { value: 13, suffix: "+", label: "aboutStatYears" },
  { value: 40, suffix: "+", label: "aboutStatPartners" },
  { value: 4, suffix: "", label: "aboutStatEmployees" },
  { value: 7, suffix: "", label: "aboutStatDays" },
];

const COUNT_DURATION_MS = 1600;

const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

/** Counts every `[data-count]` inside the container up from zero. */
const countUp = (container: HTMLElement) => {
  const counters = [...container.querySelectorAll<HTMLElement>("[data-count]")];
  const start = performance.now();

  const tick = (now: number) => {
    const progress = easeOutCubic(Math.min((now - start) / COUNT_DURATION_MS, 1));

    counters.forEach((counter) => {
      counter.textContent = String(Math.round(Number(counter.dataset.count) * progress));
    });

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
};

export const StudioAbout = () => {
  const { t } = useTranslation();
  const leadRef = useScrollProgress<HTMLParagraphElement>();
  const quoteRef = useReveal<HTMLQuoteElement>({ threshold: 0.6 });
  // Server HTML holds the final numbers; they only count when the tiles scroll in.
  const statsRef = useReveal<HTMLDListElement>({
    threshold: 0.3,
    onReveal: () => {
      if (statsRef.current) {
        countUp(statsRef.current);
      }
    },
  });
  const words = t("aboutBody").split(" ");

  return (
    <section className={styles.section} aria-labelledby="about-title">
      <div className={styles.sectionHeading}>
        <h2 id="about-title">{t("aboutTitle")}</h2>
      </div>
      <div className={styles.layout}>
        <div className={styles.copy}>
          {/* Words light up one by one as the paragraph scrolls up the screen. */}
          <p
            className={styles.lead}
            ref={leadRef}
            style={{ "--count": words.length } as CSSProperties}
          >
            {words.map((word, index) => (
              <Fragment key={index}>
                <span style={{ "--i": index } as CSSProperties}>{word}</span>{" "}
              </Fragment>
            ))}
          </p>
          <blockquote className={styles.quote} ref={quoteRef}>
            <p>{t("aboutQuote")}</p>
          </blockquote>
        </div>
        <dl
          className={styles.stats}
          aria-label={t("aboutStatsLabel")}
          ref={statsRef}
        >
          {stats.map((stat) => (
            <div className={styles.stat} key={stat.label}>
              <dt>{t(stat.label)}</dt>
              <dd>
                <span data-count={stat.value}>{stat.value}</span>
                {stat.suffix}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={styles.facts}>
        <StudioFacts />
      </div>
    </section>
  );
};
