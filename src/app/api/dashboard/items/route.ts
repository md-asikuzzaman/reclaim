import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { itemQuerySchema } from "@/lib/validations/item-query";
import { listMyItems } from "@/services/dashboard.service";

export async function GET(request: Request) {
  try {
    const user = await requireCurrentUser();
    const url = new URL(request.url);
    const query = itemQuerySchema.parse({
      search: url.searchParams.get("search") ?? undefined,
      type: url.searchParams.get("type") ?? undefined,
      category: url.searchParams.get("category") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
    });
    return apiSuccess(await listMyItems(user.id, query), "Your items loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}
