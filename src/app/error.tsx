"use client";

import { useEffect } from "react";
import Link from "next/link";
import { StateMessage } from "../components/molecules/StateMessage/StateMessage";
import { useTranslation } from "../i18n/LocaleProvider";

interface IErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ErrorPage = ({ error, reset }: IErrorProps) => {
  const { t } = useTranslation();

  // TODO(backend): forward to error telemetry (Sentry etc.) instead of console.
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StateMessage
      page
      tone="error"
      title={t("stateErrorTitle")}
      body={t("stateErrorBody")}
      action={
        <>
          <button type="button" onClick={reset}>
            {t("stateErrorAction")}
          </button>{" "}
          <Link href="/contacts">{t("navContacts")}</Link>
        </>
      }
    />
  );
};

export default ErrorPage;
