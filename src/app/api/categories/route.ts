import { rejectIfRateLimited } from "../../../lib/rateLimit";
import { getCatalogCategories } from "../../../services/catalogService";

export const GET = async (request: Request): Promise<Response> => {
  const limited = rejectIfRateLimited(request.headers);
  if (limited) {
    return limited;
  }

  try {
    const categories = await getCatalogCategories();
    return Response.json({ categories });
  } catch (error) {
    console.error("Unable to load catalog categories.", error);
    return Response.json({ error: "Unable to load categories." }, { status: 500 });
  }
};
