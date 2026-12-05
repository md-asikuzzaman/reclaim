import type { RegisterInput } from "@/lib/validations/auth";
import { parseApiResponse } from "@/services/api/client";

export type RegisteredUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "USER" | "ADMIN";
  isActive: boolean;
  createdAt: string;
};

export async function register(input: RegisterInput) {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return parseApiResponse<RegisteredUser>(response);
}
