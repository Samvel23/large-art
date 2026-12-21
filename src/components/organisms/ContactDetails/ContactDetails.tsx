"use client";

import { useTranslation } from "../../../i18n/LocaleProvider";
import { ContactChannels } from "../../molecules/ContactChannels/ContactChannels";
import { CopyableValue } from "../../molecules/CopyableValue/CopyableValue";
import styles from "./ContactDetails.module.scss";

export const ContactDetails = () => {
  const { t } = useTranslation();
  const phoneDigits = t("contactPhone").replaceAll(" ", "");

  return (
    <div className={styles.details}>
      <div>
        <h2>{t("contactAddressLabel")}</h2>
        <CopyableValue value={t("contactAddress")} />
      </div>
      <div>
        <h2>{t("contactPhoneLabel")}</h2>
        <CopyableValue
          value={t("contactPhone")}
          copyText={phoneDigits}
          action={{ href: `tel:${phoneDigits}`, label: t("contactCall") }}
        />
      </div>
      <div>
        <h2>{t("contactEmailLabel")}</h2>
        <CopyableValue
          value={t("contactEmail")}
          action={{ href: `mailto:${t("contactEmail")}`, label: t("contactWrite") }}
        />
      </div>
      <div>
        <h2>{t("contactChannelsTitle")}</h2>
        <ContactChannels />
      </div>
    </div>
  );
};
