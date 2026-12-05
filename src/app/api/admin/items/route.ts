import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/current-user";
import { itemQuerySchema } from "@/lib/validations/item-query";
import { listPublicItems } from "@/services/item.service";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const query = itemQuerySchema.parse({
      search: url.searchParams.get("search") ?? undefined,
      type: url.searchParams.get("type") ?? undefined,
      category: url.searchParams.get("category") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
    });
    return apiSuccess(await listPublicItems(query), "All items loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}
