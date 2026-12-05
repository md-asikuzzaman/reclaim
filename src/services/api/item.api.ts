import type { ItemQuery } from "@/lib/validations/item-query";
import { parseApiResponse } from "@/services/api/client";

export type PublicItem = {
  id: string;
  title: string;
  description: string;
  type: "LOST" | "FOUND";
  category:
    | "ELECTRONICS"
    | "BOOKS"
    | "ID_CARDS"
    | "KEYS"
    | "BAGS"
    | "CLOTHING"
    | "ACCESSORIES"
    | "DOCUMENTS"
    | "OTHER";
  location: string;
  occurredAt: string;
  imageUrls: string[];
  status: "OPEN" | "RESOLVED" | "CLOSED";
  createdAt: string;
  postedBy: { id: string; name: string };
};

export type ItemListResult = {
  items: PublicItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

export async function getItems(query: Partial<ItemQuery> = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }

  const response = await fetch(`/api/items?${params.toString()}`);
  return parseApiResponse<ItemListResult>(response);
}

export async function getItem(id: string) {
  const response = await fetch(`/api/items/${encodeURIComponent(id)}`);
  return parseApiResponse<PublicItem>(response);
}

export async function createItem(formData: FormData) {
  const response = await fetch("/api/items", {
    method: "POST",
    body: formData,
  });
  return parseApiResponse<PublicItem>(response);
}

export async function updateItem(id: string, formData: FormData) {
  const response = await fetch(`/api/items/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: formData,
  });
  return parseApiResponse<{ item: PublicItem; cleanupWarning: string | null }>(response);
}

export async function deleteItem(id: string) {
  const response = await fetch(`/api/items/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return parseApiResponse<{ id: string; cleanupWarning: string | null }>(response);
}
