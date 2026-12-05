import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import type { ItemQuery } from "@/lib/validations/item-query";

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
  const [items, totalItems] = await prisma.$transaction([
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
