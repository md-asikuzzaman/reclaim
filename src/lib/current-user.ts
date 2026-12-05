import { UserRole } from "@prisma/client";
import { auth } from "@/auth";
import { ApiError } from "@/lib/api-response";
import prisma from "@/lib/prisma";

const currentUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
} as const;

export async function requireCurrentUser() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    throw new ApiError("You must be signed in to do that.", 401, "UNAUTHENTICATED");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: currentUserSelect,
  });

  if (!user || !user.isActive) {
    throw new ApiError("Your account is unavailable. Please sign in again.", 401, "INACTIVE_ACCOUNT");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireCurrentUser();

  if (user.role !== UserRole.ADMIN) {
    throw new ApiError("You do not have permission to do that.", 403, "FORBIDDEN");
  }

  return user;
}
