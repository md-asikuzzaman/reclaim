import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/current-user";
import { userActiveSchema } from "@/lib/validations/admin";
import { getAdminUser, setUserActiveStatus } from "@/services/admin.service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await params;
    return apiSuccess(await getAdminUser(id), "User details loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body: unknown = await request.json();
    const { isActive } = userActiveSchema.parse(body);
    return apiSuccess(
      await setUserActiveStatus(id, isActive, admin.id),
      `Account ${isActive ? "reactivated" : "deactivated"}.`,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
