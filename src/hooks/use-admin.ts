"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AdminUserQuery } from "@/lib/validations/admin";
import {
  deleteAdminItem,
  getAdminItems,
  getAdminOverview,
  getAdminUser,
  getAdminUsers,
  setAdminUserActive,
} from "@/services/api/admin.api";

export const adminKeys = {
  all: ["admin"] as const,
  overview: () => [...adminKeys.all, "overview"] as const,
  users: (query: Partial<AdminUserQuery>) => [...adminKeys.all, "users", query] as const,
  user: (id: string) => [...adminKeys.all, "user", id] as const,
  items: (query: Record<string, unknown>) => [...adminKeys.all, "items", query] as const,
};

export function useAdminOverview() {
  return useQuery({
    queryKey: adminKeys.overview(),
    queryFn: getAdminOverview,
    enabled: typeof window !== "undefined",
  });
}

export function useAdminUsers(query: Partial<AdminUserQuery>) {
  return useQuery({
    queryKey: adminKeys.users(query),
    queryFn: () => getAdminUsers(query),
    enabled: typeof window !== "undefined",
  });
}

export function useAdminUser(id: string) {
  return useQuery({
    queryKey: adminKeys.user(id),
    queryFn: () => getAdminUser(id),
    enabled: Boolean(id) && typeof window !== "undefined",
  });
}

export function useAdminItems(query: {
  search?: string;
  type?: "LOST" | "FOUND";
  status?: "OPEN" | "RESOLVED" | "CLOSED";
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: adminKeys.items(query),
    queryFn: () => getAdminItems(query),
    enabled: typeof window !== "undefined",
  });
}

export function useSetUserActiveStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      setAdminUserActive(id, isActive),
    onSuccess: async (user) => {
      queryClient.setQueryData(adminKeys.user(user.id), user);
      await queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

export function useDeleteAdminItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminItem,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["items"] }),
      ]);
    },
  });
}
