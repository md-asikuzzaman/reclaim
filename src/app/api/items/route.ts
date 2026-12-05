import { ApiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { itemInputSchema } from "@/lib/validations/item";
import { itemQuerySchema } from "@/lib/validations/item-query";
import { createItem, listPublicItems } from "@/services/item.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = itemQuerySchema.parse({
      search: url.searchParams.get("search") ?? undefined,
      type: url.searchParams.get("type") ?? undefined,
      category: url.searchParams.get("category") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
    });

    return apiSuccess(await listPublicItems(query), "Items loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCurrentUser();
    if (user.role === "ADMIN") {
      throw new ApiError("You do not have permission to do that.", 403, "FORBIDDEN");
    }

    const formData = await request.formData();
    const input = itemInputSchema.parse({
      title: formData.get("title"),
      description: formData.get("description"),
      type: formData.get("type"),
      category: formData.get("category"),
      location: formData.get("location"),
      occurredAt: formData.get("occurredAt"),
    });
    const files = formData.getAll("images");

    if (!files.every((entry): entry is File => entry instanceof File)) {
      return Response.json(
        {
          success: false,
          message: "Invalid image upload.",
          error: { code: "INVALID_IMAGE", details: [{ field: "images", message: "Upload image files only." }] },
        },
        { status: 422 },
      );
    }

    const item = await createItem(input, files, user);
    return apiSuccess(item, "Your item was posted.", 201);
  } catch (error) {
    return handleApiError(error);
  }
}
