import type { AdminUserQuery } from "@/lib/validations/admin";
import type { ItemQuery } from "@/lib/validations/item-query";
import type { ItemListResult } from "@/services/api/item.api";
import { parseApiResponse } from "@/services/api/client";

export type AdminOverview = {
  users: { total: number; active: number; inactive: number };
  items: {
    total: number;
    lost: number;
    found: number;
    open: number;
    resolved: number;
  };
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "USER" | "ADMIN";
  isActive: boolean;
  createdAt: string;
};

export type AdminUserDetail = AdminUser & {
  _count: { items: number; responses: number };
};

export async function getAdminOverview() {
  const response = await fetch("/api/admin");
  return parseApiResponse<AdminOverview>(response);
}

export async function getAdminUsers(query: Partial<AdminUserQuery> = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const response = await fetch(`/api/admin/users?${params.toString()}`);
  return parseApiResponse<{
    users: AdminUser[];
    pagination: { page: number; pageSize: number; totalUsers: number; totalPages: number };
  }>(response);
}

export async function getAdminUser(id: string) {
  const response = await fetch(`/api/admin/users/${encodeURIComponent(id)}`);
  return parseApiResponse<AdminUserDetail>(response);
}

export async function setAdminUserActive(id: string, isActive: boolean) {
  const response = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isActive }),
  });
  return parseApiResponse<AdminUser>(response);
}

export async function getAdminItems(query: Partial<ItemQuery>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const response = await fetch(`/api/admin/items?${params.toString()}`);
  return parseApiResponse<ItemListResult>(response);
}

export async function deleteAdminItem(id: string) {
  const response = await fetch(`/api/admin/items/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return parseApiResponse<{ id: string; cleanupWarning: string | null }>(response);
}
