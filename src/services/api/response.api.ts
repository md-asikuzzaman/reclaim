import type { ResponseInput } from "@/lib/validations/response";
import { parseApiResponse } from "@/services/api/client";

export type ItemResponse = {
  id: string;
  message: string;
  proofDetails: string | null;
  responseType: "CLAIM" | "FOUND_MATCH";
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  item: {
    id: string;
    title: string;
    type: "LOST" | "FOUND";
    status: "OPEN" | "RESOLVED" | "CLOSED";
    location?: string;
    occurredAt?: string;
  };
};

export type ReceivedItemResponse = Omit<ItemResponse, "item"> & {
  responder: { id: string; name: string };
};

export async function createResponse(itemId: string, input: ResponseInput) {
  const response = await fetch(`/api/items/${encodeURIComponent(itemId)}/responses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseApiResponse<ItemResponse>(response);
}

export async function getMyResponses() {
  const response = await fetch("/api/responses");
  return parseApiResponse<ItemResponse[]>(response);
}

export async function getResponsesForItem(itemId: string) {
  const response = await fetch(`/api/items/${encodeURIComponent(itemId)}/responses`);
  return parseApiResponse<ReceivedItemResponse[]>(response);
}

export async function reviewResponse(
  responseId: string,
  status: "ACCEPTED" | "REJECTED",
) {
  const response = await fetch(`/api/responses/${encodeURIComponent(responseId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return parseApiResponse<{ id: string; status: string; reviewedAt: string }>(response);
}
