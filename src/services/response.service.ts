import { ItemStatus, ResponseStatus, ResponseType } from "@prisma/client";
import { ApiError } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import type { ResponseInput } from "@/lib/validations/response";

type Actor = { id: string };

function ensureObjectId(id: string) {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new ApiError("The requested record was not found.", 404, "NOT_FOUND");
  }
}

export async function createItemResponse(
  itemId: string,
  input: ResponseInput,
  responder: Actor,
) {
  ensureObjectId(itemId);

  const item = await prisma.item.findUnique({
    where: { id: itemId },
    select: { id: true, postedById: true, type: true, status: true },
  });
  if (!item) throw new ApiError("Item not found.", 404, "NOT_FOUND");
  if (item.postedById === responder.id) {
    throw new ApiError("You cannot respond to your own post.", 403, "OWN_ITEM");
  }
  if (item.status !== ItemStatus.OPEN) {
    throw new ApiError("This item is no longer accepting responses.", 409, "ITEM_NOT_OPEN");
  }

  const previousResponse = await prisma.itemResponse.findUnique({
    where: {
      itemId_responderId: {
        itemId,
        responderId: responder.id,
      },
    },
    select: { id: true },
  });
  if (previousResponse) {
    throw new ApiError("You have already responded to this item.", 409, "DUPLICATE_RESPONSE");
  }

  const responseType =
    item.type === "FOUND" ? ResponseType.CLAIM : ResponseType.FOUND_MATCH;

  return prisma.itemResponse.create({
    data: {
      ...input,
      responseType,
      itemId,
      responderId: responder.id,
    },
    select: {
      id: true,
      message: true,
      proofDetails: true,
      responseType: true,
      status: true,
      createdAt: true,
      item: {
        select: {
          id: true,
          title: true,
          type: true,
          status: true,
        },
      },
    },
  });
}

export async function listMyResponses(responderId: string) {
  return prisma.itemResponse.findMany({
    where: { responderId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      message: true,
      proofDetails: true,
      responseType: true,
      status: true,
      createdAt: true,
      item: {
        select: {
          id: true,
          title: true,
          type: true,
          status: true,
          location: true,
          occurredAt: true,
        },
      },
    },
  });
}

export async function listResponsesForItem(itemId: string, ownerId: string) {
  ensureObjectId(itemId);
  const item = await prisma.item.findUnique({
    where: { id: itemId },
    select: { id: true, postedById: true },
  });
  if (!item) throw new ApiError("Item not found.", 404, "NOT_FOUND");
  if (item.postedById !== ownerId) {
    throw new ApiError("Only the person who posted this item can review responses.", 403, "FORBIDDEN");
  }

  return prisma.itemResponse.findMany({
    where: { itemId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      message: true,
      proofDetails: true,
      responseType: true,
      status: true,
      createdAt: true,
      responder: { select: { id: true, name: true } },
    },
  });
}

export async function listResponsesReceivedByUser(ownerId: string) {
  return prisma.itemResponse.findMany({
    where: { item: { is: { postedById: ownerId } } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      message: true,
      proofDetails: true,
      responseType: true,
      status: true,
      createdAt: true,
      item: { select: { id: true, title: true, type: true } },
      responder: { select: { id: true, name: true } },
    },
  });
}

export async function reviewItemResponse(
  responseId: string,
  status: typeof ResponseStatus.ACCEPTED | typeof ResponseStatus.REJECTED,
  ownerId: string,
) {
  ensureObjectId(responseId);

  return prisma.$transaction(async (transaction) => {
    const response = await transaction.itemResponse.findUnique({
      where: { id: responseId },
      select: {
        id: true,
        itemId: true,
        status: true,
        item: { select: { postedById: true, status: true } },
      },
    });

    if (!response) throw new ApiError("Response not found.", 404, "NOT_FOUND");
    if (response.item.postedById !== ownerId) {
      throw new ApiError("Only the item owner can review this response.", 403, "FORBIDDEN");
    }
    if (response.status !== ResponseStatus.PENDING) {
      throw new ApiError("This response has already been reviewed.", 409, "RESPONSE_ALREADY_REVIEWED");
    }
    if (response.item.status !== ItemStatus.OPEN) {
      throw new ApiError("This item is no longer open.", 409, "ITEM_NOT_OPEN");
    }

    const reviewedAt = new Date();
    const updatedResponse = await transaction.itemResponse.update({
      where: { id: responseId },
      data: { status, reviewedAt },
      select: { id: true, status: true, reviewedAt: true, itemId: true },
    });

    if (status === ResponseStatus.ACCEPTED) {
      await transaction.item.update({
        where: { id: response.itemId },
        data: { status: ItemStatus.RESOLVED },
      });
      await transaction.itemResponse.updateMany({
        where: {
          itemId: response.itemId,
          id: { not: responseId },
          status: ResponseStatus.PENDING,
        },
        data: { status: ResponseStatus.REJECTED, reviewedAt },
      });
    }

    return updatedResponse;
  });
}
