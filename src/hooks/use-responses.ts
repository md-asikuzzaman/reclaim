"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createResponse,
  getMyResponses,
  getResponsesForItem,
  reviewResponse,
} from "@/services/api/response.api";
import { itemKeys } from "@/hooks/use-items";

export const responseKeys = {
  all: ["responses"] as const,
  mine: () => [...responseKeys.all, "mine"] as const,
  forItem: (itemId: string) => [...responseKeys.all, "item", itemId] as const,
};

export function useMyResponses() {
  return useQuery({
    queryKey: responseKeys.mine(),
    queryFn: getMyResponses,
    enabled: typeof window !== "undefined",
  });
}

export function useResponsesForItem(itemId: string) {
  return useQuery({
    queryKey: responseKeys.forItem(itemId),
    queryFn: () => getResponsesForItem(itemId),
    enabled: Boolean(itemId) && typeof window !== "undefined",
  });
}

export function useCreateResponse(itemId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { message: string; proofDetails?: string }) =>
      createResponse(itemId, { ...input, proofDetails: input.proofDetails ?? null }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: responseKeys.all }),
        queryClient.invalidateQueries({ queryKey: itemKeys.all }),
      ]);
    },
  });
}

export function useReviewResponse(itemId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      responseId,
      status,
    }: {
      responseId: string;
      status: "ACCEPTED" | "REJECTED";
    }) => reviewResponse(responseId, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: responseKeys.all }),
        queryClient.invalidateQueries({ queryKey: itemKeys.all }),
        queryClient.invalidateQueries({ queryKey: itemKeys.detail(itemId) }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });
}
