import { apiFailure, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { existingImageUrlsSchema, itemInputSchema } from "@/lib/validations/item";
import { deleteItem, getPublicItem, updateItem } from "@/services/item.service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return apiFailure("Item not found.", "NOT_FOUND", 404);
    }

    const item = await getPublicItem(id);
    if (!item) return apiFailure("Item not found.", "NOT_FOUND", 404);

    return apiSuccess(item, "Item loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { id } = await params;
    const formData = await request.formData();
    const input = itemInputSchema.parse({
      title: formData.get("title"),
      description: formData.get("description"),
      type: formData.get("type"),
      category: formData.get("category"),
      location: formData.get("location"),
      occurredAt: formData.get("occurredAt"),
    });
    const parsedUrls = JSON.parse(String(formData.get("existingImageUrls") ?? "[]")) as unknown;
    const existingImageUrls = existingImageUrlsSchema.parse(parsedUrls);
    const files = formData.getAll("images");

    if (!files.every((entry): entry is File => entry instanceof File)) {
      return apiFailure("Upload image files only.", "INVALID_IMAGE", 422);
    }

    const result = await updateItem(id, input, files, existingImageUrls, user);
    return apiSuccess(
      { item: result.item, cleanupWarning: result.cleanupWarning },
      result.cleanupWarning ?? "Your item was updated.",
      200,
      { warning: result.cleanupWarning },
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { id } = await params;
    const result = await deleteItem(id, user);
    return apiSuccess(result, result.cleanupWarning ?? "Your item was deleted.", 200, {
      warning: result.cleanupWarning,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
