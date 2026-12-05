"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ItemQuery } from "@/lib/validations/item-query";
import {
  createItem,
  deleteItem,
  getItem,
  getItems,
  updateItem,
} from "@/services/api/item.api";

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

export function useCreateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => createItem(formData),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: itemKeys.all });
    },
  });
}

export function useUpdateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      updateItem(id, formData),
    onSuccess: async (result) => {
      queryClient.setQueryData(itemKeys.detail(result.item.id), result.item);
      await queryClient.invalidateQueries({ queryKey: itemKeys.all });
    },
  });
}

export function useDeleteItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteItem(id),
    onSuccess: async (_result, id) => {
      queryClient.removeQueries({ queryKey: itemKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: itemKeys.all });
    },
  });
}
