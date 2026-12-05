import { ItemStatus, ItemType, Prisma, UserRole } from "@prisma/client";
import { ApiError } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import type { AdminUserQuery } from "@/lib/validations/admin";
import { deleteCloudinaryImages } from "@/services/cloudinary.service";

export async function getAdminOverview() {
  const [
    totalUsers,
    activeUsers,
    totalItems,
    lostItems,
    foundItems,
    openItems,
    resolvedItems,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.item.count(),
    prisma.item.count({ where: { type: ItemType.LOST } }),
    prisma.item.count({ where: { type: ItemType.FOUND } }),
    prisma.item.count({ where: { status: ItemStatus.OPEN } }),
    prisma.item.count({ where: { status: ItemStatus.RESOLVED } }),
  ]);

  return {
    users: { total: totalUsers, active: activeUsers, inactive: totalUsers - activeUsers },
    items: {
      total: totalItems,
      lost: lostItems,
      found: foundItems,
      open: openItems,
      resolved: resolvedItems,
    },
  };
}

export async function listAdminUsers(query: AdminUserQuery) {
  const where: Prisma.UserWhereInput = {};
  if (query.status) where.isActive = query.status === "ACTIVE";
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { email: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.pageSize;
  const [users, totalUsers] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: query.pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      totalUsers,
      totalPages: Math.ceil(totalUsers / query.pageSize),
    },
  };
}

export async function getAdminUser(userId: string) {
  if (!/^[a-f\d]{24}$/i.test(userId)) {
    throw new ApiError("User not found.", 404, "NOT_FOUND");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: { select: { items: true, responses: true } },
    },
  });
  if (!user) throw new ApiError("User not found.", 404, "NOT_FOUND");
  return user;
}

export async function setUserActiveStatus(
  targetUserId: string,
  isActive: boolean,
  actingAdminId: string,
) {
  if (!/^[a-f\d]{24}$/i.test(targetUserId)) {
    throw new ApiError("User not found.", 404, "NOT_FOUND");
  }
  if (targetUserId === actingAdminId && !isActive) {
    throw new ApiError("You cannot deactivate your own account.", 409, "CANNOT_DEACTIVATE_SELF");
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, role: true, isActive: true },
  });
  if (!target) throw new ApiError("User not found.", 404, "NOT_FOUND");
  if (target.isActive === isActive) {
    throw new ApiError(
      isActive ? "This account is already active." : "This account is already inactive.",
      409,
      "STATUS_UNCHANGED",
    );
  }

  if (!isActive && target.role === UserRole.ADMIN) {
    const activeAdmins = await prisma.user.count({
      where: { role: UserRole.ADMIN, isActive: true },
    });
    if (activeAdmins <= 1) {
      throw new ApiError("At least one active administrator must remain.", 409, "LAST_ACTIVE_ADMIN");
    }
  }

  return prisma.user.update({
    where: { id: targetUserId },
    data: { isActive },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
    },
  });
}

export async function deleteAdminItem(itemId: string) {
  if (!/^[a-f\d]{24}$/i.test(itemId)) {
    throw new ApiError("Item not found.", 404, "NOT_FOUND");
  }

  const item = await prisma.item.findUnique({
    where: { id: itemId },
    select: { id: true, imageUrls: true },
  });
  if (!item) throw new ApiError("Item not found.", 404, "NOT_FOUND");

  await prisma.$transaction([
    prisma.itemResponse.deleteMany({ where: { itemId } }),
    prisma.item.delete({ where: { id: itemId } }),
  ]);

  let cleanupWarning: string | null = null;
  try {
    const cleanup = await deleteCloudinaryImages(item.imageUrls);
    if (cleanup.failed.length > 0) cleanupWarning = "One or more images could not be removed from storage.";
  } catch {
    cleanupWarning = "The item was deleted, but its images could not be removed from storage.";
  }
  if (cleanupWarning) console.error("Admin deleted an item but Cloudinary cleanup failed.");

  return { id: item.id, cleanupWarning };
}
