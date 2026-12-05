"use client";

import { useQuery } from "@tanstack/react-query";
import type { ItemQuery } from "@/lib/validations/item-query";
import { getItem, getItems } from "@/services/api/item.api";

export const itemKeys = {
  all: ["items"] as const,
  lists: () => [...itemKeys.all, "list"] as const,
  list: (query: Partial<ItemQuery>) => [...itemKeys.lists(), query] as const,
  detail: (id: string) => [...itemKeys.all, "detail", id] as const,
};

export function useItems(query: Partial<ItemQuery> = {}) {
  return useQuery({
    queryKey: itemKeys.list(query),
    queryFn: () => getItems(query),
    enabled: typeof window !== "undefined",
  });
}

export function useItem(id: string) {
  return useQuery({
    queryKey: itemKeys.detail(id),
    queryFn: () => getItem(id),
    enabled: Boolean(id) && typeof window !== "undefined",
  });
}
