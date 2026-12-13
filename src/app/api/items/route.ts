import { rejectIfRateLimited } from "../../../lib/rateLimit";
import type { NextRequest } from "next/server";
import {
  getCatalogItems,
  isCatalogValidationError,
  parseItemQuery,
} from "../../../services/catalogService";

export const GET = async (request: NextRequest): Promise<Response> => {
  const limited = rejectIfRateLimited(request.headers);
  if (limited) {
    return limited;
  }

  try {
    const query = parseItemQuery(request.nextUrl.searchParams);
    return Response.json(await getCatalogItems(query));
  } catch (error) {
    if (isCatalogValidationError(error)) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error("Unable to load catalog items.", error);
    return Response.json({ error: "Unable to load items." }, { status: 500 });
  }
};
