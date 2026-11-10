import Link from "next/link";
import { useTranslation } from "../../../i18n/LocaleProvider";
import styles from "./StudioIntro.module.scss";

export const StudioIntro = () => {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.graphic} aria-hidden="true">
        <span>LA</span>
      </div>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>{t("sectionStudio")}</p>
        <h2>{t("homeStudioTitle")}</h2>
        <p className={styles.description}>{t("homeStudioDescription")}</p>
        <Link href="/contacts">{t("homeStudioAction")} <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
  );
};
