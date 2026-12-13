import { rejectIfRateLimited } from "../../../../lib/rateLimit";
import type { NextRequest } from "next/server";
import {
  getCatalogItem,
  isCatalogValidationError,
  parseItemId,
} from "../../../../services/catalogService";

export const GET = async (
  request: NextRequest,
  context: RouteContext<"/api/items/[id]">,
): Promise<Response> => {
  const limited = rejectIfRateLimited(request.headers);
  if (limited) {
    return limited;
  }

  try {
    const { id } = await context.params;
    const item = await getCatalogItem(parseItemId(id));
    if (!item) {
      return Response.json({ error: "Item not found." }, { status: 404 });
    }
    return Response.json({ item });
  } catch (error) {
    if (isCatalogValidationError(error)) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error("Unable to load catalog item.", error);
    return Response.json({ error: "Unable to load item." }, { status: 500 });
  }
};
