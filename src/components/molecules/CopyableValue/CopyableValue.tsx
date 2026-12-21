"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useTranslation } from "../../../i18n/LocaleProvider";
import { Icon } from "../../atoms/Icon/Icon";
import styles from "./CopyableValue.module.scss";

interface ICopyableValueProps {
  value: string;
  /** Text copied to the clipboard when it differs from the displayed value. */
  copyText?: string;
  /** Optional direct action shown next to the value (e.g. tel: / mailto:). */
  action?: { href: string; label: string };
}

const writeToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for insecure contexts / older browsers.
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.appendChild(field);
    try {
      field.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      document.body.removeChild(field);
      previousFocus?.focus();
    }
  }
};

export const CopyableValue = ({ value, copyText, action }: ICopyableValueProps) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
  }, []);

  const handleCopy = async (event: MouseEvent<HTMLButtonElement>) => {
    // React clears currentTarget once the handler yields, so keep it before awaiting.
    const button = event.currentTarget;
    if (!(await writeToClipboard(copyText ?? value))) {
      // Copy blocked: select the text so the user can copy it manually.
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(button);
      selection?.removeAllRanges();
      selection?.addRange(range);
      return;
    }
    setCopied(true);
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => setCopied(false), 1600);
  };

  return (
    <span className={styles.wrap}>
      <button
        className={styles.value}
        type="button"
        onClick={handleCopy}
        title={t("copyHint")}
      >
        {value}
      </button>
      <span className={`${styles.tip} ${copied ? styles.visible : ""}`} role="status">
        {copied ? t("copied") : ""}
      </span>
      {action ? (
        <a className={styles.action} href={action.href}>
          {action.label} <Icon name="arrowRight" />
        </a>
      ) : null}
    </span>
  );
};
