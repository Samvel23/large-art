"use client";

import { useTranslation } from "../../../i18n/LocaleProvider";
import { Icon, type TIconName } from "../../atoms/Icon/Icon";
import styles from "./ContactChannels.module.scss";

interface IContactChannel {
  icon: TIconName;
  label: string;
  href: string;
}

// Same accounts as largeart.org; tracking parameters removed.
const channels: IContactChannel[] = [
  { icon: "instagram", label: "Instagram", href: "https://www.instagram.com/large.art.studio" },
  { icon: "youtube", label: "YouTube", href: "https://youtube.com/@largeart-studio7134" },
  { icon: "facebook", label: "Facebook", href: "https://www.facebook.com/share/1Gicw75wHB/" },
  { icon: "behance", label: "Behance", href: "https://www.behance.net/gordemirkhanyan" },
  { icon: "telegram", label: "Telegram", href: "https://t.me/+37444533133" },
  { icon: "whatsapp", label: "WhatsApp", href: "https://wa.me/37444533133" },
  { icon: "viber", label: "Viber", href: "viber://chat?number=%2B37444533133" },
];

export const ContactChannels = () => {
  const { t } = useTranslation();

  return (
    <ul className={styles.list}>
      {channels.map((channel) => (
        <li key={channel.icon}>
          <a
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={channel.label}
            title={channel.label}
          >
            <Icon name={channel.icon} />
          </a>
        </li>
      ))}
      <li>
        <a
          href={`mailto:${t("contactEmail")}`}
          aria-label={t("contactEmailLabel")}
          title={t("contactEmailLabel")}
        >
          <Icon name="email" />
        </a>
      </li>
    </ul>
  );
};
