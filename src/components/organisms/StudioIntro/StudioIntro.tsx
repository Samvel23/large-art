import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "../../../i18n/LocaleProvider";
import styles from "./StudioIntro.module.scss";

export const StudioIntro = () => {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.graphic} aria-hidden="true">
        <Image
          className={styles.logo}
          src="/la_logo.png"
          alt=""
          width={220}
          height={220}
          priority={false}
        />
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
