import nodemailer, { type Transporter } from "nodemailer";
import { getFileExtension } from "../lib/attachmentRules";
import { toHeaderSafeText } from "../lib/requestGuards";
import type { IInquiry, IInquiryRepository } from "../types/studio";

// Inquiries are mailed to the studio inbox (INQUIRY_TO, e.g. info@largeart.org) through the
// hosting account's SMTP server. Nothing is kept on the web server: the mailbox is the record,
// and the privacy page says so. Without SMTP settings the endpoint answers 503 instead of
// pretending the message arrived.
export const INQUIRY_UNAVAILABLE = "INQUIRY_UNAVAILABLE";

const ATTACHMENT_TYPES: Record<string, string> = {
  ".csv": "text/csv",
  ".pdf": "application/pdf",
  ".rar": "application/vnd.rar",
  ".zip": "application/zip",
};

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "::1", "localhost"]);

const SIMPLE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ISmtpSettings {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
}

const readSettings = (): ISmtpSettings | null => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, INQUIRY_TO } = process.env;
  const port = Number(SMTP_PORT ?? 465);
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !INQUIRY_TO || !Number.isInteger(port)) {
    return null;
  }
  return {
    host: SMTP_HOST,
    port,
    user: SMTP_USER,
    pass: SMTP_PASS,
    from: SMTP_FROM || SMTP_USER,
    to: INQUIRY_TO,
  };
};

const globalForMail = globalThis as unknown as { inquiryTransport?: Transporter };

const getTransport = (settings: ISmtpSettings): Transporter => {
  if (!globalForMail.inquiryTransport) {
    globalForMail.inquiryTransport = nodemailer.createTransport({
      host: settings.host,
      port: settings.port,
      // 465 is implicit TLS; other ports must upgrade with STARTTLS or fail. Only a mail server
      // on this machine (loopback, e.g. the test sink) may be reached without TLS.
      secure: settings.port === 465,
      requireTLS: settings.port !== 465 && !LOOPBACK_HOSTS.has(settings.host),
      auth: { user: settings.user, pass: settings.pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 30_000,
    });
  }
  return globalForMail.inquiryTransport;
};

const buildText = (inquiry: IInquiry): string => {
  const details = [
    `Name: ${inquiry.name}`,
    inquiry.company ? `Company: ${inquiry.company}` : "",
    inquiry.email ? `Email: ${inquiry.email}` : "",
    inquiry.phone ? `Phone: ${inquiry.phone}` : "",
    `Topic: ${inquiry.topic || "contact"}`,
    `Consent to processing: ${inquiry.consent === true ? "yes" : "no"}`,
  ].filter(Boolean);
  return `${details.join("\n")}\n\n${inquiry.message}`;
};

export const smtpInquiryRepository: IInquiryRepository = {
  create: async (inquiry) => {
    const settings = readSettings();
    if (!settings) {
      throw new Error(`${INQUIRY_UNAVAILABLE}: SMTP settings are missing.`);
    }

    const replyTo = SIMPLE_EMAIL.test(inquiry.email) ? inquiry.email : undefined;
    const topic = toHeaderSafeText(inquiry.topic || "contact", 40);
    const name = toHeaderSafeText(inquiry.name, 80);

    await getTransport(settings).sendMail({
      from: settings.from,
      to: settings.to,
      ...(replyTo ? { replyTo } : {}),
      subject: `Large-art Studio inquiry (${topic}): ${name}`,
      text: buildText(inquiry),
      attachments: inquiry.attachments?.map((attachment) => ({
        filename: toHeaderSafeText(attachment.name, 255),
        content: Buffer.from(attachment.data),
        // Type from the checked extension, never from the client's claim.
        contentType: ATTACHMENT_TYPES[getFileExtension(attachment.name)] ?? "application/octet-stream",
      })),
    });
  },
};
