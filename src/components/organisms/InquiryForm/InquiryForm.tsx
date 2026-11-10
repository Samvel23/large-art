"use client";

import { useState, type FormEvent } from "react";
import { useTranslation } from "../../../i18n/LocaleProvider";
import styles from "./InquiryForm.module.scss";

type TSubmissionState = "idle" | "sending" | "success" | "error";

export const InquiryForm = () => {
  const { t } = useTranslation();
  const [submissionState, setSubmissionState] = useState<TSubmissionState>("idle");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmissionState("sending");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const inquiry = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inquiry),
      });

      if (!response.ok) {
        throw new Error("Inquiry submission failed.");
      }

      form.reset();
      setSubmissionState("success");
    } catch {
      setSubmissionState("error");
    }
  };

  return (
    <form className={styles.form} id="inquiry" onSubmit={handleSubmit}>
      <h2>{t("contactFormTitle")}</h2>
      <label>
        <span>{t("formName")}</span>
        <input name="name" autoComplete="name" required maxLength={120} />
      </label>
      <label>
        <span>{t("formEmail")}</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      </label>
      <label>
        <span>{t("formPhone")}</span>
        <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
      </label>
      <label>
        <span>{t("formMessage")}</span>
        <textarea name="message" rows={5} required maxLength={4000} />
      </label>
      <button type="submit" disabled={submissionState === "sending"}>
        {submissionState === "sending" ? t("formSending") : t("formSubmit")}
        <span aria-hidden="true">↗</span>
      </button>
      {submissionState === "success" ? (
        <p className={styles.success} role="status">{t("formSuccess")}</p>
      ) : null}
      {submissionState === "error" ? (
        <p className={styles.error} role="alert">{t("formError")}</p>
      ) : null}
    </form>
  );
};
