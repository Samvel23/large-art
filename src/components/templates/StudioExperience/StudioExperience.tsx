"use client";

import type { ReactNode } from "react";
import type { IStudioPageData, TStudioPage } from "../../../types/studio";
import { SiteHeader } from "../../organisms/SiteHeader/SiteHeader";
import { SiteFooter } from "../../organisms/SiteFooter/SiteFooter";
import { StudioLanding } from "../../organisms/StudioLanding/StudioLanding";
import { StudioPageContent } from "../../organisms/StudioPageContent/StudioPageContent";
import styles from "./StudioExperience.module.scss";

interface IStudioExperienceProps {
  route: TStudioPage;
  data: IStudioPageData;
  catalog?: ReactNode;
}

export const StudioExperience = ({
  route,
  data,
  catalog,
}: IStudioExperienceProps) => (
  <div className={styles.page} id="top">
    <SiteHeader />
    <main>
      {route === "home" ? (
        <StudioLanding pillars={data.pillars} />
      ) : (
        <StudioPageContent route={route} data={data} catalog={catalog} />
      )}
    </main>
    <SiteFooter />
  </div>
);
