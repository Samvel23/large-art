"use client";

import { useEffect, useRef } from "react";
import styles from "./ScrollProgress.module.scss";

/** Thin yellow bar along the top of the window showing how far down the page you are. */
export const ScrollProgress = () => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;

      bar?.style.setProperty("--page-progress", Math.min(Math.max(progress, 0), 1).toFixed(4));
    };

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div className={styles.bar} ref={barRef} aria-hidden="true" />;
};
