import {
  MAX_ATTACHMENTS_TOTAL_BYTES,
  isRealAttachment,
  validateAttachments,
} from "../../../lib/attachmentRules";
import { rejectIfInquiryRateLimited } from "../../../lib/rateLimit";
import { isCrossSiteRequest } from "../../../lib/requestGuards";
import { INQUIRY_UNAVAILABLE } from "../../../repositories/smtpInquiryRepository";
import { createInquiry } from "../../../services/inquiryService";

// Attachments plus text fields and multipart boundaries; anything larger is refused unread.
const MAX_MULTIPART_BYTES = MAX_ATTACHMENTS_TOTAL_BYTES + 1024 * 1024;
const MAX_JSON_BYTES = 64 * 1024;
// Multipart bodies are read into memory (up to ~26 MB each); a few at a time is plenty for a
// studio and keeps one Passenger process from running out of memory.
const MAX_CONCURRENT_UPLOADS = 2;
let activeUploads = 0;

const readMultipart = async (request: Request): Promise<unknown | Response> => {
  const formData = await request.formData();
  const files = formData
    .getAll("files")
    .filter((value): value is File => value instanceof File && isRealAttachment(value));
  if (validateAttachments(files)) {
    return Response.json({ error: "INQUIRY_INVALID: Attachment file is invalid." }, { status: 400 });
  }

  return {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    company: String(formData.get("company") ?? ""),
    message: String(formData.get("message") ?? ""),
    topic: String(formData.get("topic") ?? ""),
    website: String(formData.get("website") ?? ""),
    consent: formData.get("consent") === "true",
    attachments: await Promise.all(
      files.map(async (file) => ({
        name: file.name,
        type: file.type,
        size: file.size,
        data: await file.arrayBuffer(),
      })),
    ),
  };
};

export const POST = async (request: Request): Promise<Response> => {
  // Pages on other sites must not be able to post visitors' browsers into this form.
  if (isCrossSiteRequest(request.headers)) {
    return Response.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  }

  const limited = rejectIfInquiryRateLimited(request.headers);
  if (limited) {
    return limited;
  }

  const isMultipart = request.headers.get("content-type")?.includes("multipart/form-data") ?? false;

  // Check the declared size before reading the body, so oversized uploads never reach memory.
  // Node stops reading at Content-Length, so a smaller declared size cannot smuggle more in.
  const declaredLength = request.headers.get("content-length");
  const contentLength = declaredLength === null ? NaN : Number(declaredLength);
  if (!Number.isInteger(contentLength) || contentLength < 0) {
    return Response.json({ error: "Content-Length header is required." }, { status: 411 });
  }
  if (contentLength > (isMultipart ? MAX_MULTIPART_BYTES : MAX_JSON_BYTES)) {
    return Response.json({ error: "INQUIRY_INVALID: Upload is too large." }, { status: 413 });
  }
  if (isMultipart && activeUploads >= MAX_CONCURRENT_UPLOADS) {
    return Response.json(
      { error: "The server is busy. Try again shortly." },
      { status: 503, headers: { "Retry-After": "10" } },
    );
  }

  let payload: unknown;
  if (isMultipart) {
    activeUploads += 1;
  }
  try {
    try {
      payload = isMultipart ? await readMultipart(request) : await request.json();
    } catch {
      return Response.json(
        { error: isMultipart ? "Request body is not valid form data." : "Request body must be valid JSON." },
        { status: 400 },
      );
    }
    if (payload instanceof Response) {
      return payload;
    }

    await createInquiry(payload);
    return Response.json({ received: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("INQUIRY_INVALID:")) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof Error && error.message.startsWith(`${INQUIRY_UNAVAILABLE}:`)) {
      console.error("Inquiry email is not configured: set SMTP_* and INQUIRY_TO.");
      return Response.json({ error: "Inquiries are temporarily unavailable." }, { status: 503 });
    }

    console.error("Unable to send studio inquiry.", error);
    return Response.json({ error: "Unable to send inquiry." }, { status: 502 });
  } finally {
    if (isMultipart) {
      activeUploads -= 1;
    }
  }
};
