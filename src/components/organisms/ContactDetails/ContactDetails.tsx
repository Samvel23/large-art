import { useTranslation } from "../../../i18n/LocaleProvider";
import styles from "./ContactDetails.module.scss";

export const ContactDetails = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.details}>
      <div>
        <span>01</span>
        <h2>{t("contactAddressLabel")}</h2>
        <p>{t("contactAddress")}</p>
      </div>
      <div>
        <span>02</span>
        <h2>{t("contactPhoneLabel")}</h2>
        <p><a href={`tel:${t("contactPhone").replaceAll(" ", "")}`}>{t("contactPhone")}</a></p>
      </div>
      <div>
        <span>03</span>
        <h2>{t("contactEmailLabel")}</h2>
        <p><a href={`mailto:${t("contactEmail")}`}>{t("contactEmail")}</a></p>
      </div>
    </div>
  );
};
