import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { profileUpdateSchema } from "@/lib/validations/profile";
import { updateUserProfile } from "@/services/dashboard.service";

export async function GET() {
  try {
    const user = await requireCurrentUser();
    return apiSuccess(user, "Your profile loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireCurrentUser();
    const body: unknown = await request.json();
    const input = profileUpdateSchema.parse(body);
    return apiSuccess(
      await updateUserProfile(user.id, input),
      "Your profile was updated.",
    );
  } catch (error) {
    return handleApiError(error);
  }
}
