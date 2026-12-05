import { ResponseStatus } from "@prisma/client";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { responseReviewSchema } from "@/lib/validations/response";
import { reviewItemResponse } from "@/services/response.service";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { id } = await params;
    const body: unknown = await request.json();
    const { status } = responseReviewSchema.parse(body);
    const result = await reviewItemResponse(
      id,
      status === "ACCEPTED" ? ResponseStatus.ACCEPTED : ResponseStatus.REJECTED,
      user.id,
    );
    return apiSuccess(result, `Response ${status.toLowerCase()}.`);
  } catch (error) {
    return handleApiError(error);
  }
}
