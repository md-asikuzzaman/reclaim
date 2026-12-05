import { apiSuccess, handleApiError } from "@/lib/api-response";
import { registerSchema } from "@/lib/validations/auth";
import { registerUser } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const input = registerSchema.parse(body);
    const user = await registerUser(input);
    return apiSuccess(user, "Your account has been created.", 201);
  } catch (error) {
    return handleApiError(error);
  }
}
