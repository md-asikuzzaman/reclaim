import { ItemStatus, Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import type { ItemQuery } from "@/lib/validations/item-query";

export async function getStudentDashboard(userId: string) {
  const where: Prisma.ItemWhereInput = { postedById: userId };
  const [total, open, resolved, recentItems, recentResponses] = await Promise.all([
    prisma.item.count({ where }),
    prisma.item.count({ where: { ...where, status: ItemStatus.OPEN } }),
    prisma.item.count({ where: { ...where, status: ItemStatus.RESOLVED } }),
    prisma.item.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 4,
      select: {
        id: true,
        title: true,
        type: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.itemResponse.findMany({
      where: {
        OR: [
          { responderId: userId },
          { item: { is: { postedById: userId } } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        responseType: true,
        status: true,
        createdAt: true,
        responderId: true,
        item: {
          select: {
            id: true,
            title: true,
            postedById: true,
          },
        },
        responder: { select: { name: true } },
      },
    }),
  ]);

  return {
    counts: { total, open, resolved },
    recentItems,
    recentResponses,
  };
}

export async function listMyItems(userId: string, query: ItemQuery) {
  const where: Prisma.ItemWhereInput = { postedById: userId };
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
      select: {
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
        postedBy: { select: { id: true, name: true } },
      },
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

export async function updateUserProfile(
  userId: string,
  input: { name: string; phone: string | null | undefined },
) {
  return prisma.user.update({
    where: { id: userId },
    data: { name: input.name, phone: input.phone },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
    },
  });
}
