import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { listMyResponses } from "@/services/response.service";

export async function GET() {
  try {
    const user = await requireCurrentUser();
    return apiSuccess(await listMyResponses(user.id), "Your responses loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}
