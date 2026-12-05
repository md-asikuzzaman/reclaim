import { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import type { ItemInput } from "@/lib/validations/item";
import { deleteCloudinaryImages, uploadImages } from "@/services/cloudinary.service";
import type { ItemQuery } from "@/lib/validations/item-query";
import type { requireCurrentUser } from "@/lib/current-user";

const publicItemSelect = {
  id: true,
  title: true,
  description: true,
  type: true,
  category: true,
  location: true,
  occurredAt: true,
  imageUrls: true,
  status: true,
  createdAt: true,
  postedBy: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.ItemSelect;

export async function listPublicItems(query: ItemQuery) {
  const where: Prisma.ItemWhereInput = {};

  if (query.type) where.type = query.type;
  if (query.category) where.category = query.category;
  if (query.status) where.status = query.status;
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
      { location: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.pageSize;
  const [items, totalItems] = await Promise.all([
    prisma.item.findMany({
      where,
      select: publicItemSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: query.pageSize,
    }),
    prisma.item.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / query.pageSize),
    },
  };
}

export async function getPublicItem(id: string) {
  return prisma.item.findUnique({
    where: { id },
    select: publicItemSelect,
  });
}

export async function getRecentPublicItems(type: "LOST" | "FOUND", take = 3) {
  return prisma.item.findMany({
    where: { type, status: "OPEN" },
    select: publicItemSelect,
    orderBy: { createdAt: "desc" },
    take,
  });
}

type AuthenticatedUser = Awaited<ReturnType<typeof requireCurrentUser>>;

function ensureObjectId(id: string) {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new ApiError("Item not found.", 404, "NOT_FOUND");
  }
}

async function requireOwnedItem(id: string, user: AuthenticatedUser) {
  ensureObjectId(id);
  const item = await prisma.item.findUnique({ where: { id } });

  if (!item) throw new ApiError("Item not found.", 404, "NOT_FOUND");
  if (item.postedById !== user.id) {
    throw new ApiError("You can only manage your own item posts.", 403, "FORBIDDEN");
  }

  return item;
}

export async function createItem(input: ItemInput, files: File[], user: AuthenticatedUser) {
  const imageUrls = await uploadImages(files);

  try {
    return await prisma.item.create({
      data: {
        ...input,
        imageUrls,
        postedById: user.id,
      },
      select: publicItemSelect,
    });
  } catch (error) {
    try {
      const cleanup = await deleteCloudinaryImages(imageUrls);
      if (cleanup.failed.length > 0) {
        throw new Error("Cloudinary cleanup was incomplete.");
      }
    } catch {
      console.error("Cloudinary cleanup failed after item creation failed.");
      throw new ApiError(
        "The item could not be saved and temporary images could not be removed.",
        502,
        "ITEM_CREATE_CLEANUP_FAILED",
      );
    }
    throw error;
  }
}

export async function updateItem(
  id: string,
  input: ItemInput,
  files: File[],
  existingImageUrls: string[],
  user: AuthenticatedUser,
) {
  const item = await requireOwnedItem(id, user);
  if (item.status !== "OPEN") {
    throw new ApiError("Only open items can be edited.", 409, "ITEM_NOT_EDITABLE");
  }

  if (existingImageUrls.some((url) => !item.imageUrls.includes(url))) {
    throw new ApiError("The selected existing images do not belong to this item.", 422, "INVALID_IMAGE_SELECTION");
  }

  if (existingImageUrls.length + files.length > 3) {
    throw new ApiError("An item can have up to 3 images.", 422, "TOO_MANY_IMAGES");
  }

  const uploadedUrls = await uploadImages(files);
  const imageUrls = [...existingImageUrls, ...uploadedUrls];

  let updatedItem;
  try {
    updatedItem = await prisma.item.update({
      where: { id },
      data: { ...input, imageUrls },
      select: publicItemSelect,
    });
  } catch (error) {
    try {
      const cleanup = await deleteCloudinaryImages(uploadedUrls);
      if (cleanup.failed.length > 0) {
        throw new Error("Cloudinary cleanup was incomplete.");
      }
    } catch {
      console.error("Cloudinary cleanup failed after item update failed.");
      throw new ApiError(
        "The item could not be updated and temporary images could not be removed.",
        502,
        "ITEM_UPDATE_CLEANUP_FAILED",
      );
    }
    throw error;
  }

  const removedUrls = item.imageUrls.filter((url) => !existingImageUrls.includes(url));
  let cleanupWarning: string | null = null;
  try {
    const cleanup = await deleteCloudinaryImages(removedUrls);
    if (cleanup.failed.length > 0) {
      cleanupWarning = "One or more replaced images could not be removed from storage.";
    }
  } catch {
    cleanupWarning = "The item was updated, but replaced images could not be removed from storage.";
  }

  if (cleanupWarning) {
    console.error("Item was updated but some previous Cloudinary images could not be removed.");
  }

  return {
    item: updatedItem,
    cleanupWarning,
  };
}

export async function deleteItem(id: string, user: AuthenticatedUser) {
  const item = await requireOwnedItem(id, user);
  await prisma.$transaction([
    prisma.itemResponse.deleteMany({ where: { itemId: id } }),
    prisma.item.delete({ where: { id } }),
  ]);

  let cleanupWarning: string | null = null;
  try {
    const cleanup = await deleteCloudinaryImages(item.imageUrls);
    if (cleanup.failed.length > 0) cleanupWarning = "One or more images could not be removed from storage.";
  } catch {
    cleanupWarning = "The item was deleted, but its images could not be removed from storage.";
  }

  if (cleanupWarning) {
    console.error("Item was deleted but some Cloudinary images could not be removed.");
  }

  return {
    id: item.id,
    cleanupWarning,
  };
}
