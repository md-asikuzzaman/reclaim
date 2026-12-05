"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { Button } from "@/components/ui/button";
import { useAdminUser, useSetUserActiveStatus } from "@/hooks/use-admin";

export function AdminUserDetail({ id }: { id: string }) {
  const query = useAdminUser(id);
  const toggle = useSetUserActiveStatus();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function changeStatus() {
    if (!query.data) return;
    const active = query.data.isActive;
    if (!window.confirm(`${active ? "Deactivate" : "Reactivate"} ${query.data.name}'s account?`)) return;
    setError("");
    setNotice("");
    try {
      const user = await toggle.mutateAsync({ id, isActive: !active });
      setNotice(`${user.name}'s account is ${user.isActive ? "active" : "inactive"}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The account status could not be changed.");
    }
  }

  return (
    <AdminFrame description="Account information and activity summary." title="User details">
      <Link className="text-sm font-medium text-teal-800 hover:underline" href="/admin/users">← All users</Link>
      {query.isPending ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading user details...</p>
      ) : query.isError ? (
        <p role="alert" className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-800">
          {query.error instanceof Error ? query.error.message : "User details could not be loaded."}
        </p>
      ) : (
        <article className="mt-5 max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{query.data.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{query.data.email}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${query.data.isActive ? "bg-teal-50 text-teal-900" : "bg-slate-100 text-slate-700"}`}>
              {query.data.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <dl className="mt-6 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
            <div><dt className="text-xs text-slate-500">Role</dt><dd className="mt-1 text-sm font-medium text-slate-900">{query.data.role.toLowerCase()}</dd></div>
            <div><dt className="text-xs text-slate-500">Phone</dt><dd className="mt-1 text-sm font-medium text-slate-900">{query.data.phone || "Not provided"}</dd></div>
            <div><dt className="text-xs text-slate-500">Item posts</dt><dd className="mt-1 text-sm font-medium text-slate-900">{query.data._count.items}</dd></div>
            <div><dt className="text-xs text-slate-500">Responses submitted</dt><dd className="mt-1 text-sm font-medium text-slate-900">{query.data._count.responses}</dd></div>
            <div><dt className="text-xs text-slate-500">Joined</dt><dd className="mt-1 text-sm font-medium text-slate-900">{new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(query.data.createdAt))}</dd></div>
          </dl>
          {notice && <p role="status" className="mt-5 text-sm text-teal-900">{notice}</p>}
          {error && <p role="alert" className="mt-5 text-sm text-red-700">{error}</p>}
          <Button
            className="mt-6 h-10"
            disabled={toggle.isPending}
            onClick={changeStatus}
            type="button"
            variant={query.data.isActive ? "destructive" : "default"}
          >
            {toggle.isPending ? "Updating..." : query.data.isActive ? "Deactivate account" : "Reactivate account"}
          </Button>
        </article>
      )}
    </AdminFrame>
  );
}
