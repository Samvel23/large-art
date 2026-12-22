import {
  ATTACHMENT_EXTENSIONS,
  MAX_ATTACHMENT_BYTES,
  getFileExtension,
  validateAttachments,
} from "../lib/attachmentRules";
import { smtpInquiryRepository } from "../repositories/smtpInquiryRepository";
import type { IInquiry } from "../types/studio";

const isInquiry = (value: unknown): value is IInquiry => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const inquiry = value as Record<string, unknown>;

  return (
    typeof inquiry.name === "string" &&
    typeof inquiry.email === "string" &&
    typeof inquiry.phone === "string" &&
    typeof inquiry.message === "string" &&
    (inquiry.topic === undefined || typeof inquiry.topic === "string") &&
    (inquiry.company === undefined || typeof inquiry.company === "string") &&
    (inquiry.consent === undefined || typeof inquiry.consent === "boolean") &&
    (inquiry.website === undefined || typeof inquiry.website === "string") &&
    (inquiry.attachmentNames === undefined ||
      (Array.isArray(inquiry.attachmentNames) &&
        inquiry.attachmentNames.every((name) => typeof name === "string"))) &&
    (inquiry.attachmentSizes === undefined ||
      (Array.isArray(inquiry.attachmentSizes) &&
        inquiry.attachmentSizes.every((size) => typeof size === "number"))) &&
    (inquiry.attachments === undefined ||
      (Array.isArray(inquiry.attachments) &&
        inquiry.attachments.every((attachment) =>
          typeof attachment === "object" &&
          attachment !== null &&
          typeof attachment.name === "string" &&
          typeof attachment.type === "string" &&
          typeof attachment.size === "number" &&
          attachment.data instanceof ArrayBuffer
        )))
  );
};

export const createInquiry = async (value: unknown): Promise<void> => {
  if (!isInquiry(value)) {
    throw new Error("INQUIRY_INVALID: Please provide a valid inquiry.");
  }

  // Honeypot: people never see the "website" field, bots fill it. Answer as if it was sent,
  // so the bot learns nothing, and drop it.
  if (value.website) {
    return;
  }

  const inquiry: IInquiry = {
    name: value.name.trim(),
    email: value.email.trim(),
    phone: value.phone.trim(),
    message: value.message.trim(),
    ...(value.topic ? { topic: value.topic.trim() } : {}),
    ...(value.company ? { company: value.company.trim() } : {}),
    ...(value.consent !== undefined ? { consent: value.consent } : {}),
    ...(value.attachmentNames ? { attachmentNames: value.attachmentNames } : {}),
    ...(value.attachmentSizes ? { attachmentSizes: value.attachmentSizes } : {}),
    ...(value.attachments ? { attachments: value.attachments } : {}),
  };

  if (
    inquiry.name.length === 0 ||
    inquiry.name.length > 120 ||
    inquiry.email.length > 254 ||
    (inquiry.topic === "data-matrix-printing" &&
      inquiry.email.length === 0 &&
      inquiry.phone.length === 0) ||
    (inquiry.topic === "data-matrix-printing" &&
      inquiry.email.length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) ||
    (inquiry.topic !== "data-matrix-printing" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) ||
    inquiry.phone.length > 40 ||
    (inquiry.topic?.length ?? 0) > 100 ||
    // Personal data law Art. 8-9: processing needs the visitor's consent, on every form.
    inquiry.consent !== true ||
    (inquiry.attachmentNames?.some((name) =>
      name.length === 0 || name.length > 255 ||
      !(ATTACHMENT_EXTENSIONS as readonly string[]).includes(getFileExtension(name))
    ) ?? false) ||
    (inquiry.attachmentSizes?.some((size) =>
      !Number.isInteger(size) || size <= 0 || size > MAX_ATTACHMENT_BYTES
    ) ?? false) ||
    (inquiry.attachments !== undefined &&
      (validateAttachments(inquiry.attachments) !== null ||
        inquiry.attachments.some((attachment) =>
          attachment.name.length > 255 ||
          !Number.isInteger(attachment.size) ||
          attachment.size <= 0 ||
          attachment.data.byteLength !== attachment.size
        ))) ||
    inquiry.message.length === 0 ||
    inquiry.message.length > 4000
  ) {
    throw new Error("INQUIRY_INVALID: Inquiry fields are invalid.");
  }

  await smtpInquiryRepository.create(inquiry);
};
