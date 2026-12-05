"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ItemQuery } from "@/lib/validations/item-query";
import {
  getDashboardSummary,
  getMyItems,
  getMyProfile,
  getReceivedResponses,
  updateMyProfile,
} from "@/services/api/dashboard.api";
import { itemKeys } from "@/hooks/use-items";
import { responseKeys } from "@/hooks/use-responses";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  summary: () => [...dashboardKeys.all, "summary"] as const,
  items: (query: Partial<ItemQuery>) => [...dashboardKeys.all, "items", query] as const,
  profile: () => [...dashboardKeys.all, "profile"] as const,
  receivedResponses: () => [...dashboardKeys.all, "received-responses"] as const,
};

export function useDashboardSummary() {
  return useQuery({
    queryKey: dashboardKeys.summary(),
    queryFn: getDashboardSummary,
    enabled: typeof window !== "undefined",
  });
}

export function useMyItems(query: Partial<ItemQuery> = {}) {
  return useQuery({
    queryKey: dashboardKeys.items(query),
    queryFn: () => getMyItems(query),
    enabled: typeof window !== "undefined",
  });
}

export function useMyProfile() {
  return useQuery({
    queryKey: dashboardKeys.profile(),
    queryFn: getMyProfile,
    enabled: typeof window !== "undefined",
  });
}

export function useReceivedResponses() {
  return useQuery({
    queryKey: dashboardKeys.receivedResponses(),
    queryFn: getReceivedResponses,
    enabled: typeof window !== "undefined",
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMyProfile,
    onSuccess: async (profile) => {
      queryClient.setQueryData(dashboardKeys.profile(), profile);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
        queryClient.invalidateQueries({ queryKey: itemKeys.all }),
        queryClient.invalidateQueries({ queryKey: responseKeys.all }),
      ]);
    },
  });
}
