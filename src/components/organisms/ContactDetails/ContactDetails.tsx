"use client";

import { useTranslation } from "../../../i18n/LocaleProvider";
import { CopyableValue } from "../../molecules/CopyableValue/CopyableValue";
import styles from "./ContactDetails.module.scss";

export const ContactDetails = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.details}>
      <div>
        <h2>{t("contactAddressLabel")}</h2>
        <CopyableValue value={t("contactAddress")} />
      </div>
      <div>
        <h2>{t("contactPhoneLabel")}</h2>
        <CopyableValue value={t("contactPhone")} copyText={t("contactPhone").replaceAll(" ", "")} />
      </div>
      <div>
        <h2>{t("contactEmailLabel")}</h2>
        <CopyableValue value={t("contactEmail")} />
      </div>
    </div>
  );
};
