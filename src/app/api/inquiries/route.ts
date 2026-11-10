import { createInquiry } from "../../../services/inquiryService";

export const POST = async (request: Request): Promise<Response> => {
  let payload: unknown;

  try {
    payload = await request.json();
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
