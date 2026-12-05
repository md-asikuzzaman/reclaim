import type { ItemQuery } from "@/lib/validations/item-query";
import type { ItemListResult, PublicItem } from "@/services/api/item.api";
import type { ItemResponse, ReceivedItemResponse } from "@/services/api/response.api";
import { parseApiResponse } from "@/services/api/client";

export type DashboardSummary = {
  counts: { total: number; open: number; resolved: number };
  recentItems: Array<Pick<PublicItem, "id" | "title" | "type" | "status" | "createdAt">>;
  recentResponses: Array<
    Pick<ItemResponse, "id" | "responseType" | "status" | "createdAt"> & {
      responderId: string;
      item: { id: string; title: string; postedById: string };
      responder: { name: string };
    }
  >;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "USER" | "ADMIN";
  isActive: boolean;
};

export type ReceivedResponse = Omit<ReceivedItemResponse, "responder"> & {
  item: { id: string; title: string; type: "LOST" | "FOUND" };
  responder: { id: string; name: string };
};

export async function getDashboardSummary() {
  const response = await fetch("/api/dashboard");
  return parseApiResponse<DashboardSummary>(response);
}

export async function getMyItems(query: Partial<ItemQuery> = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }

  const response = await fetch(`/api/dashboard/items?${params.toString()}`);
  return parseApiResponse<ItemListResult>(response);
}

export async function getMyProfile() {
  const response = await fetch("/api/users/me");
  return parseApiResponse<Profile>(response);
}

export async function updateMyProfile(input: { name: string; phone: string }) {
  const response = await fetch("/api/users/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseApiResponse<Profile>(response);
}

export async function getReceivedResponses() {
  const response = await fetch("/api/dashboard/received-responses");
  return parseApiResponse<ReceivedResponse[]>(response);
}
