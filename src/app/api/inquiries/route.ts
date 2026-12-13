import { createInquiry } from "../../../services/inquiryService";

// TODO(backend): add rate limiting, spam/bot protection (e.g. captcha token) and
// authentication here before connecting a real database or mail provider.
export const POST = async (request: Request): Promise<Response> => {
  let payload: unknown;

  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const formData = await request.formData();
      const files = formData
        .getAll("files")
        .filter((value): value is File => value instanceof File);
      const allowedExtensions = [".csv", ".pdf", ".rar", ".zip"];
      const totalSize = files.reduce((sum, file) => sum + file.size, 0);
      const invalidFile =
        files.length > 5 ||
        totalSize > 25 * 1024 * 1024 ||
        files.find((file) => {
          const dot = file.name.lastIndexOf(".");
          const extension = dot === -1 ? "" : file.name.slice(dot).toLowerCase();
          return !allowedExtensions.includes(extension) || file.size > 10 * 1024 * 1024;
        });
      if (invalidFile) {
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
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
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
