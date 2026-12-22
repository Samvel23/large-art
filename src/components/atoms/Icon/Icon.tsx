import {
  FaArrowDown,
  FaArrowLeft,
  FaArrowRight,
  FaArrowUp,
  FaAsterisk,
  FaBehance,
  FaChevronDown,
  FaEnvelope,
  FaFacebook,
  FaInstagram,
  FaMoon,
  FaPause,
  FaPlay,
  FaSun,
  FaTelegram,
  FaViber,
  FaWhatsapp,
  FaXmark,
  FaYoutube,
} from "react-icons/fa6";
import type { IconType } from "react-icons";
import styles from "./Icon.module.scss";

const icons = {
  arrowDown: FaArrowDown,
  arrowLeft: FaArrowLeft,
  arrowRight: FaArrowRight,
  arrowUp: FaArrowUp,
  asterisk: FaAsterisk,
  behance: FaBehance,
  chevronDown: FaChevronDown,
  close: FaXmark,
  email: FaEnvelope,
  facebook: FaFacebook,
  instagram: FaInstagram,
  moon: FaMoon,
  pause: FaPause,
  play: FaPlay,
  sun: FaSun,
  telegram: FaTelegram,
  viber: FaViber,
  whatsapp: FaWhatsapp,
  youtube: FaYoutube,
} satisfies Record<string, IconType>;

export type TIconName = keyof typeof icons;

interface IIconProps {
  name: TIconName;
}

// Decorative only: every call site already has a text label, so icons are hidden from AT.
export const Icon = ({ name }: IIconProps) => {
  const Glyph = icons[name];

  return <Glyph className={styles.icon} data-icon={name} aria-hidden="true" focusable="false" />;
};
