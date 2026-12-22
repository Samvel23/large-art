"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useTranslation, type TTranslationKey } from "../../../i18n/LocaleProvider";
import { isRealAttachment, validateAttachments } from "../../../lib/attachmentRules";
import { submitInquiry, submitInquiryWithAttachments } from "../../../services/inquiryClientService";
import { Icon } from "../../atoms/Icon/Icon";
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

// Data Matrix quote fields, in the order they are listed in the inquiry message.
const dataMatrixSummaryFields: [TTranslationKey, string][] = [
  ["dataMatrixCompany", "company"],
  ["dataMatrixCodeType", "codeType"],
  ["dataMatrixValueRange", "valueRange"],
  ["dataMatrixQuantity", "quantity"],
  ["dataMatrixCodeSize", "codeSize"],
  ["dataMatrixMaterial", "material"],
  ["dataMatrixComment", "comment"],
];

export const InquiryForm = ({
  topic,
  titleKey = "contactFormTitle",
  submitKey = "formSubmit",
  successKey = "formSuccess",
  messageKey = "formMessage",
  variant = "default",
}: IInquiryFormProps) => {
  const { t } = useTranslation();
  const isDataMatrix = variant === "data-matrix";
  const [submissionState, setSubmissionState] = useState<TSubmissionState>("idle");
  const [fileError, setFileError] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [selectedFileNames, setSelectedFileNames] = useState<string[]>([]);

  const handleFileChange = (event: FormEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);

    if (validateAttachments(files)) {
      setFileError(t("dataMatrixFileError"));
      setSelectedFileNames([]);
      input.value = "";
      return;
    }

    setFileError("");
    setSelectedFileNames(files.map((file) => file.name));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!consentAccepted) {
      setSubmissionState("error");
      return;
    }
    setSubmissionState("sending");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const field = (name: string): string => String(formData.get(name) ?? "");

    try {
      if (isDataMatrix) {
        // An empty file input still submits a nameless placeholder; send only real files.
        const attachmentFiles = formData
          .getAll("files")
          .filter((value): value is File => value instanceof File && isRealAttachment(value));
        formData.delete("files");
        attachmentFiles.forEach((file) => formData.append("files", file));

        const phoneOrEmail = field("phoneOrEmail");
        const isEmail = phoneOrEmail.includes("@");
        const attachmentSummary = attachmentFiles
          .map((file) => `${file.name} (${file.size} bytes)`)
          .join(", ");
        const message = [
          ...dataMatrixSummaryFields.map(([labelKey, name]) => `${t(labelKey)}: ${field(name)}`),
          attachmentFiles.length ? `${t("dataMatrixFileLabel")}: ${attachmentSummary}` : "",
        ]
          .filter(Boolean)
          .join("\n");

        formData.set("name", field("name"));
        formData.set("email", isEmail ? phoneOrEmail : "");
        formData.set("phone", isEmail ? "" : phoneOrEmail);
        formData.set("company", field("company"));
        formData.set("message", message);
        formData.set("topic", "data-matrix-printing");
        formData.set("consent", consentAccepted ? "true" : "false");
        await submitInquiryWithAttachments(formData);
      } else {
        await submitInquiry({
          name: field("name"),
          email: field("email"),
          phone: field("phone"),
          message: field("message"),
          topic: field("topic"),
          consent: consentAccepted,
          website: field("website"),
        });
      }

      form.reset();
      setConsentAccepted(false);
      setFileError("");
      setSelectedFileNames([]);
      setSubmissionState("success");
    } catch {
      setSubmissionState("error");
    }
  };

  return (
    <form
      className={`${styles.form} ${isDataMatrix ? styles.dataMatrixForm : ""}`}
      id="inquiry"
      onSubmit={handleSubmit}
    >
      {isDataMatrix ? (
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
              <div className={styles.selectWrap}>
                <select name="codeType" defaultValue="ecc200">
                  <option value="ecc200">{t("dataMatrixCodeTypeEcc200")}</option>
                  <option value="gs1">{t("dataMatrixCodeTypeGs1")}</option>
                </select>
              </div>
            </label>
            <label>
              <span>{t("dataMatrixValueRange")}</span>
              <div className={styles.selectWrap}>
                <select name="valueRange" defaultValue="list">
                  <option value="list">{t("dataMatrixValueRangeList")}</option>
                  <option value="repeated">{t("dataMatrixValueRangeRepeated")}</option>
                  <option value="unique">{t("dataMatrixValueRangeUnique")}</option>
                </select>
              </div>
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
            <div className={styles.selectWrap}>
              <select name="material" defaultValue="selfAdhesivePaper">
                <option value="selfAdhesivePaper">{t("dataMatrixMaterialPaper")}</option>
                <option value="plasticFilm">{t("dataMatrixMaterialFilm")}</option>
                <option value="cardboard">{t("dataMatrixMaterialCardboard")}</option>
                <option value="other">{t("dataMatrixMaterialOther")}</option>
              </select>
            </div>
          </label>
          <div className={styles.fileField}>
            <span id="data-matrix-files-title">{t("dataMatrixFileLabel")}</span>
            <div className={styles.filePicker}>
              <input
                className={styles.fileInput}
                id="data-matrix-files"
                name="files"
                type="file"
                aria-labelledby="data-matrix-files-title"
                aria-describedby="data-matrix-files-hint"
                accept=".csv,.pdf,.rar,.zip"
                multiple
                onChange={handleFileChange}
              />
              <label className={styles.fileButton} htmlFor="data-matrix-files">
                {t("dataMatrixChooseFiles")}
              </label>
              <span className={styles.fileStatus}>
                {selectedFileNames.length ? selectedFileNames.join(", ") : t("dataMatrixNoFile")}
              </span>
            </div>
            <small id="data-matrix-files-hint">{t("dataMatrixFileHint")}</small>
          </div>
          {fileError ? <p className={styles.error} role="alert">{fileError}</p> : null}
          <label>
            <span>{t("dataMatrixComment")}</span>
            <textarea name="comment" rows={5} maxLength={4000} />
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
      {/* Honeypot: hidden from people and assistive tech; bots that fill every field reveal themselves. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label>
          <span>{t("formHoneypotLabel")}</span>
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <p className={styles.privacyNote}>
        {t("formPrivacyNote")} <Link href="/legal">{t("formLegalLink")}</Link>
      </p>
      <label className={styles.consent}>
        <input
          type="checkbox"
          name="consent"
          required
          checked={consentAccepted}
          onChange={(event) => setConsentAccepted(event.target.checked)}
        />
        <span>{t(isDataMatrix ? "dataMatrixConsent" : "formConsent")}</span>
      </label>
      <button type="submit" disabled={submissionState === "sending" || Boolean(fileError)}>
        {submissionState === "sending" ? t("formSending") : t(submitKey)}
        {isDataMatrix ? null : <Icon name="arrowRight" />}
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
