"use client";

import type { ReactNode } from "react";
import { ScrollProgress } from "../../atoms/ScrollProgress/ScrollProgress";
import { SiteFooter } from "../../organisms/SiteFooter/SiteFooter";
import { SiteHeader } from "../../organisms/SiteHeader/SiteHeader";
import styles from "./SitePage.module.scss";

interface ISitePageProps {
  children: ReactNode;
}

/** Page shell for routes outside the studio data model (legal and information pages). */
export const SitePage = ({ children }: ISitePageProps) => (
  <div className={styles.page} id="top">
    <ScrollProgress />
    <SiteHeader />
    <main id="main" tabIndex={-1}>
      {children}
    </main>
    <SiteFooter />
  </div>
);
