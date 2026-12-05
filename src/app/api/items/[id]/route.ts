import { apiFailure, apiSuccess, handleApiError } from "@/lib/api-response";
import { getPublicItem } from "@/services/item.service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return apiFailure("Item not found.", "NOT_FOUND", 404);
    }

    const item = await getPublicItem(id);
    if (!item) return apiFailure("Item not found.", "NOT_FOUND", 404);

    return apiSuccess(item, "Item loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}
