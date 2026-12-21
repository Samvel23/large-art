import type { ReactNode } from "react";
import styles from "./StateMessage.module.scss";

export type TStateMessageTone = "empty" | "error";

interface IStateMessageProps {
  tone: TStateMessageTone;
  title: string;
  body?: string;
  action?: ReactNode;
  /** Wrap in standard page-level gutters (for loading.tsx / error.tsx). */
  page?: boolean;
}

/**
 * Shared empty / error / loading block. See docs/DESIGN_SYSTEM.md, section "UI states".
 * Errors use role="alert"; empty uses role="status".
 */
export const StateMessage = ({ tone, title, body, action, page = false }: IStateMessageProps) => {
  const content = (
    <div className={`${styles.state} ${styles[tone]}`} role={tone === "error" ? "alert" : "status"}>
      <h2>{title}</h2>
      {body ? <p>{body}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );

  return page ? <main className={styles.page}>{content}</main> : content;
};
