"use client";

import { useTranslation } from "../../../i18n/LocaleProvider";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./MotionToggle.module.scss";

interface IMotionToggleProps {
  paused: boolean;
  onToggle: () => void;
  /** What moves, e.g. "Partner logos", so screen readers know which animation this controls. */
  label: string;
  className?: string;
}

/**
 * Pause/play for content that moves on its own for more than 5 s (WCAG 2.2.2). Hidden under
 * reduced motion, where those animations are already off.
 */
export const MotionToggle = ({ paused, onToggle, label, className }: IMotionToggleProps) => {
  const { t } = useTranslation();
  const action = paused ? t("motionPlay") : t("motionPause");

  return (
    <button
      type="button"
      className={`${styles.toggle} ${className ?? ""}`}
      aria-pressed={paused}
      aria-label={`${action}: ${label}`}
      title={action}
      onClick={onToggle}
    >
      <Icon name={paused ? "play" : "pause"} />
    </button>
  );
};
