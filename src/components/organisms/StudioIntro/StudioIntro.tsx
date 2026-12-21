import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { useScrollProgress } from "../../../lib/motion";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./StudioIntro.module.scss";

export const StudioIntro = () => {
  const { t } = useTranslation();
  const sectionRef = useScrollProgress<HTMLElement>();

  return (
    <section className={styles.section} ref={sectionRef}>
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
        <h2>{t("homeStudioTitle")}</h2>
        <p className={styles.description}>{t("homeStudioDescription")}</p>
        <Link href="/contacts">{t("homeStudioAction")} <Icon name="arrowRight" /></Link>
      </div>
    </section>
  );
};
