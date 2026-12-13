import {
  MAX_ATTACHMENTS_TOTAL_BYTES,
  isRealAttachment,
  validateAttachments,
} from "../../../lib/attachmentRules";
import { createInquiry } from "../../../services/inquiryService";

// Attachments plus text fields and multipart boundaries; anything larger is refused unread.
const MAX_MULTIPART_BYTES = MAX_ATTACHMENTS_TOTAL_BYTES + 1024 * 1024;
const MAX_JSON_BYTES = 64 * 1024;

// TODO(backend): add rate limiting, spam/bot protection (e.g. captcha token) and
// authentication here before connecting a real database or mail provider.
export const POST = async (request: Request): Promise<Response> => {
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

  let payload: unknown;

  try {
    if (isMultipart) {
      const formData = await request.formData();
      const files = formData
        .getAll("files")
        .filter((value): value is File => value instanceof File && isRealAttachment(value));
      if (validateAttachments(files)) {
        return Response.json(
          { error: "INQUIRY_INVALID: Attachment file is invalid." },
          { status: 400 },
        );
      }

      payload = {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        company: String(formData.get("company") ?? ""),
        message: String(formData.get("message") ?? ""),
        topic: String(formData.get("topic") ?? ""),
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
    } else {
      payload = await request.json();
    }
  } catch {
    return Response.json(
      { error: isMultipart ? "Request body is not valid form data." : "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  try {
    await createInquiry(payload);
    return Response.json({ received: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("INQUIRY_INVALID:")) {
      return Response.json({ error: error.message }, { status: 400 });
    }

    console.error("Unable to store studio inquiry.", error);
    return Response.json({ error: "Unable to store inquiry." }, { status: 500 });
  }
};
