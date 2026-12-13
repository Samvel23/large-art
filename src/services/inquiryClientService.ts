import type { IInquiryPayload } from "../types/studio";

// Browser-side data layer for inquiries. UI components must call these helpers
// instead of using fetch directly.
// TODO(backend): point INQUIRIES_ENDPOINT at the real API base URL (env var)
// once the inquiry service is deployed; auth headers/CSRF tokens go here too.
const INQUIRIES_ENDPOINT = "/api/inquiries";

const assertOk = async (response: Response): Promise<void> => {
  if (response.ok) {
    return;
  }

  // Keep the status and server message so callers can tell validation (4xx)
  // from server (5xx) failures.
  let detail = "";
  try {
    const body = (await response.json()) as { error?: string };
    detail = body.error ?? "";
  } catch {
    // Non-JSON error body.
  }
  throw new Error(`Inquiry submission failed (${response.status}). ${detail}`.trim());
};

/** Contact form: JSON payload. */
export const submitInquiry = async (payload: IInquiryPayload): Promise<void> => {
  await assertOk(
    await fetch(INQUIRIES_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
};

/** Data Matrix quote form: multipart so attachments (.csv/.pdf/.rar/.zip) upload. */
export const submitInquiryWithAttachments = async (
  formData: FormData,
): Promise<void> => {
  await assertOk(await fetch(INQUIRIES_ENDPOINT, { method: "POST", body: formData }));
};
