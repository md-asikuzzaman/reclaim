import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/current-user";
import { deleteAdminItem } from "@/services/admin.service";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const result = await deleteAdminItem(id);
    return apiSuccess(result, result.cleanupWarning ?? "Item removed.");
  } catch (error) {
    return handleApiError(error);
  }
}
