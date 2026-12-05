import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireCurrentUser } from "@/lib/current-user";
import { responseInputSchema } from "@/lib/validations/response";
import {
  createItemResponse,
  listResponsesForItem,
} from "@/services/response.service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { id } = await params;
    return apiSuccess(await listResponsesForItem(id, user.id), "Responses loaded.");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { id } = await params;
    const body: unknown = await request.json();
    const input = responseInputSchema.parse(body);
    const response = await createItemResponse(id, input, user);
    return apiSuccess(response, "Your response was sent.", 201);
  } catch (error) {
    return handleApiError(error);
  }
}
