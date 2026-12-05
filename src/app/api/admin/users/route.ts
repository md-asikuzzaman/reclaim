import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/current-user";
import { adminUserQuerySchema } from "@/lib/validations/admin";
import { listAdminUsers } from "@/services/admin.service";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const query = adminUserQuerySchema.parse({
      search: url.searchParams.get("search") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
    });
    return apiSuccess(await listAdminUsers(query), "Users loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}
