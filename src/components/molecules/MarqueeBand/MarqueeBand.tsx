"use client";

import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import { useScrollProgress } from "../../../lib/motion";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./MarqueeBand.module.scss";

const words: TTranslationKey[] = ["navPhoto", "navDesign", "navDataMatrix", "navStore", "navServices"];

// The tape loops by one run, so a run must be wider than the widest visible tape (130% of a
// 5K screen plus the scroll shift). Five English labels at the 30px cap measure about 1,590px per set.
const SETS_PER_RUN = 6;

const Run = ({ labels }: { labels: string[] }) => (
  <div className={styles.group}>
    {Array.from({ length: SETS_PER_RUN }, () => labels).flat().map((label, index) => (
      <span className={styles.item} key={index}>
        {label}
        <Icon name="asterisk" />
      </span>
    ))}
  </div>
);

/**
 * Two crossing printer's tapes of service names. Each tape loops on its own and
 * is pushed sideways by page scroll. Decorative: the same links are in the header.
 */
export const MarqueeBand = () => {
  const { t } = useTranslation();
  const bandRef = useScrollProgress<HTMLDivElement>();
  const labels = words.map((key) => t(key));

  return (
    <div className={styles.band} ref={bandRef} aria-hidden="true">
      <div className={`${styles.tape} ${styles.back}`}>
        <div className={styles.track}>
          <Run labels={labels} />
          <Run labels={labels} />
        </div>
      </div>
      <div className={`${styles.tape} ${styles.front}`}>
        <div className={styles.track}>
          <Run labels={labels} />
          <Run labels={labels} />
        </div>
      </div>
    </div>
  );
};
