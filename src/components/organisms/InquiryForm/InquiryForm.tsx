"use client";

import { useState, type FormEvent } from "react";
import {
  useTranslation,
  type TTranslationKey,
} from "../../../i18n/LocaleProvider";
import styles from "./InquiryForm.module.scss";

type TSubmissionState = "idle" | "sending" | "success" | "error";

interface IInquiryFormProps {
  topic?: string;
  titleKey?: TTranslationKey;
  submitKey?: TTranslationKey;
  successKey?: TTranslationKey;
  messageKey?: TTranslationKey;
  variant?: "default" | "data-matrix";
}

export const InquiryForm = ({
  topic,
  titleKey = "contactFormTitle",
  submitKey = "formSubmit",
  successKey = "formSuccess",
  messageKey = "formMessage",
  variant = "default",
}: IInquiryFormProps) => {
  const { t } = useTranslation();
  const [submissionState, setSubmissionState] = useState<TSubmissionState>("idle");
  const [fileError, setFileError] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const handleFileChange = (event: FormEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    const allowedExtensions = [".csv", ".pdf", ".rar", ".zip"];
    const invalidFile = files.find((file) => {
      const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      return !allowedExtensions.includes(extension) || file.size > 10 * 1024 * 1024;
    });

    if (invalidFile) {
      setFileError(t("dataMatrixFileError"));
      input.value = "";
      return;
    }

    setFileError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (variant === "data-matrix" && !consentAccepted) {
      setSubmissionState("error");
      return;
    }
    setSubmissionState("sending");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const attachmentFiles =
      variant === "data-matrix"
        ? Array.from(formData.getAll("files") as File[]).filter(
            (file) => file.name.length > 0,
          )
        : [];
    const isDataMatrix = variant === "data-matrix";
    const phoneOrEmail = String(formData.get("phoneOrEmail") ?? "");
    const email = phoneOrEmail.includes("@") ? phoneOrEmail : "";
    const phone = phoneOrEmail.includes("@") ? "" : phoneOrEmail;
    const message = isDataMatrix
      ? [
          `${t("dataMatrixCompany")}: ${String(formData.get("company") ?? "")}`,
          `${t("dataMatrixCodeType")}: ${String(formData.get("codeType") ?? "")}`,
          `${t("dataMatrixValueRange")}: ${String(formData.get("valueRange") ?? "")}`,
          `${t("dataMatrixQuantity")}: ${String(formData.get("quantity") ?? "")}`,
          `${t("dataMatrixCodeSize")}: ${String(formData.get("codeSize") ?? "")}`,
          `${t("dataMatrixMaterial")}: ${String(formData.get("material") ?? "")}`,
          `${t("dataMatrixComment")}: ${String(formData.get("comment") ?? "")}`,
          attachmentFiles.length
            ? `${t("dataMatrixFileLabel")}: ${attachmentFiles.map((file) => `${file.name} (${file.size} bytes)`).join(", ")}`
            : "",
        ].filter(Boolean).join("\n")
      : String(formData.get("message") ?? "");
    try {
      let body: BodyInit;
      if (isDataMatrix) {
        body = formData;
        formData.set("name", String(formData.get("name") ?? ""));
        formData.set("email", email);
        formData.set("phone", phone);
        formData.set("company", String(formData.get("company") ?? ""));
        formData.set("message", message);
        formData.set("topic", "data-matrix-printing");
        formData.set("consent", consentAccepted ? "true" : "false");
      } else {
        body = JSON.stringify({
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          message: String(formData.get("message") ?? ""),
          topic: String(formData.get("topic") ?? ""),
        });
      }

      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: isDataMatrix ? undefined : { "Content-Type": "application/json" },
        body,
      });

      if (!response.ok) {
        throw new Error("Inquiry submission failed.");
      }

      form.reset();
      setConsentAccepted(false);
      setFileError("");
      setSubmissionState("success");
    } catch {
      setSubmissionState("error");
    }
  };

  return (
    <form
      className={`${styles.form} ${variant === "data-matrix" ? styles.dataMatrixForm : ""}`}
      id="inquiry"
      onSubmit={handleSubmit}
    >
      {variant === "data-matrix" ? (
        <>
          {topic ? <input type="hidden" name="topic" value={topic} /> : null}
          <div className={styles.fieldPair}>
            <label>
              <span>{t("dataMatrixName")}</span>
              <input name="name" autoComplete="name" required maxLength={120} />
            </label>
            <label>
              <span>{t("dataMatrixCompany")}</span>
              <input name="company" autoComplete="organization" maxLength={160} />
            </label>
          </div>
          <label>
            <span>{t("dataMatrixPhoneOrEmail")}</span>
            <input name="phoneOrEmail" autoComplete="email" required maxLength={254} />
          </label>
          <div className={styles.fieldPair}>
            <label>
              <span>{t("dataMatrixCodeType")}</span>
              <select name="codeType" defaultValue="ecc200">
                <option value="ecc200">{t("dataMatrixCodeTypeEcc200")}</option>
                <option value="gs1">{t("dataMatrixCodeTypeGs1")}</option>
              </select>
            </label>
            <label>
              <span>{t("dataMatrixValueRange")}</span>
              <select name="valueRange" defaultValue="list">
                <option value="list">{t("dataMatrixValueRangeList")}</option>
                <option value="repeated">{t("dataMatrixValueRangeRepeated")}</option>
                <option value="unique">{t("dataMatrixValueRangeUnique")}</option>
              </select>
            </label>
          </div>
          <div className={styles.fieldPair}>
            <label>
              <span>{t("dataMatrixQuantity")}</span>
              <input name="quantity" inputMode="numeric" maxLength={100} />
            </label>
            <label>
              <span>{t("dataMatrixCodeSize")}</span>
              <input name="codeSize" maxLength={100} />
            </label>
          </div>
          <label>
            <span>{t("dataMatrixMaterial")}</span>
            <select name="material" defaultValue="selfAdhesivePaper">
              <option value="selfAdhesivePaper">{t("dataMatrixMaterialPaper")}</option>
              <option value="plasticFilm">{t("dataMatrixMaterialFilm")}</option>
              <option value="cardboard">{t("dataMatrixMaterialCardboard")}</option>
              <option value="other">{t("dataMatrixMaterialOther")}</option>
            </select>
          </label>
          <label>
            <span>{t("dataMatrixFileLabel")}</span>
            <input
              className={styles.fileInput}
              name="files"
              type="file"
              accept=".csv,.pdf,.rar,.zip"
              multiple
              onChange={handleFileChange}
            />
            <small>{t("dataMatrixFileHint")}</small>
          </label>
          {fileError ? <p className={styles.error} role="alert">{fileError}</p> : null}
          <label>
            <span>{t("dataMatrixComment")}</span>
            <textarea name="comment" rows={5} maxLength={4000} />
          </label>
          <label className={styles.consent}>
            <input
              type="checkbox"
              name="consent"
              required
              checked={consentAccepted}
              onChange={(event) => setConsentAccepted(event.target.checked)}
            />
            <span>{t("dataMatrixConsent")}</span>
          </label>
        </>
      ) : (
        <>
          <h2>{t(titleKey)}</h2>
          {topic ? <input type="hidden" name="topic" value={topic} /> : null}
          <label>
            <span>{t("formName")}</span>
            <input name="name" autoComplete="name" required maxLength={120} />
          </label>
          <label>
            <span>{t("formEmail")}</span>
            <input name="email" type="email" autoComplete="email" required maxLength={254} />
          </label>
          <label>
            <span>{t("formPhone")}</span>
            <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
          </label>
          <label>
            <span>{t(messageKey)}</span>
            <textarea name="message" rows={5} required maxLength={4000} />
          </label>
        </>
      )}
      <button type="submit" disabled={submissionState === "sending" || Boolean(fileError)}>
        {submissionState === "sending" ? t("formSending") : t(submitKey)}
        {variant !== "data-matrix" ? <span aria-hidden="true">↗</span> : null}
      </button>
      {submissionState === "success" ? (
        <p className={styles.success} role="status">{t(successKey)}</p>
      ) : null}
      {submissionState === "error" ? (
        <p className={styles.error} role="alert">{t("formError")}</p>
      ) : null}
    </form>
  );
};
