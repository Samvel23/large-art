"use client";

import { PageSkeleton } from "../components/molecules/PageSkeleton/PageSkeleton";
import { useTranslation } from "../i18n/LocaleProvider";

const Loading = () => {
  const { t } = useTranslation();

  return <PageSkeleton label={t("stateLoading")} />;
};

export default Loading;
