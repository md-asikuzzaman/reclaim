import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { getStudentDashboard } from "@/services/dashboard.service";

export async function GET() {
  try {
    const user = await requireCurrentUser();
    return apiSuccess(await getStudentDashboard(user.id), "Dashboard loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}
