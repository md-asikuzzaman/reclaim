import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/current-user";
import { getAdminOverview } from "@/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    return apiSuccess(await getAdminOverview(), "Admin overview loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}
