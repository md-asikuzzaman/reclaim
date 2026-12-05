import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { listResponsesReceivedByUser } from "@/services/response.service";

export async function GET() {
  try {
    const user = await requireCurrentUser();
    return apiSuccess(
      await listResponsesReceivedByUser(user.id),
      "Responses on your posts loaded.",
    );
  } catch (error) {
    return handleApiError(error);
  }
}
