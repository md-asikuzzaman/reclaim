"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { AdminFrame } from "@/components/admin/admin-frame";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAdminUsers, useSetUserActiveStatus } from "@/hooks/use-admin";
import { adminUserFilterSchema } from "@/lib/validations/forms";

export function AdminUsers() {
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const form = useForm<
    z.input<typeof adminUserFilterSchema>,
    unknown,
    z.output<typeof adminUserFilterSchema>
  >({
    resolver: zodResolver(adminUserFilterSchema),
    defaultValues: { search: "", status: "" },
  });
  const search = useWatch({ control: form.control, name: "search" });
  const status = useWatch({ control: form.control, name: "status" });
  const query = useAdminUsers({ search, status: status || undefined, page, pageSize: 20 });
  const toggle = useSetUserActiveStatus();

  async function changeStatus(id: string, isActive: boolean, name: string) {
    const action = isActive ? "reactivate" : "deactivate";
    if (!window.confirm(`Are you sure you want to ${action} ${name}'s account?`)) return;
    setError("");
    setNotice("");
    try {
      const user = await toggle.mutateAsync({ id, isActive });
      setNotice(`${user.name}'s account was ${isActive ? "reactivated" : "deactivated"}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The account status could not be updated.");
    }
  }

  return (
    <AdminFrame description="Search accounts and control access to ReClaim." title="Manage users">
      <Form {...form}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <FormField
            control={form.control}
            name="search"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel className="sr-only">Search users</FormLabel>
                <FormControl>
                  <Input
                    className="h-10 bg-white"
                    maxLength={100}
                    placeholder="Search name or email"
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      setPage(1);
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Account status</FormLabel>
                <FormControl>
                  <select
                    className="h-10 rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      setPage(1);
                    }}
                  >
                    <option value="">All accounts</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </Form>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{notice}</p>}
      {query.isPending ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading users...</p>
      ) : query.isError ? (
        <p role="alert" className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-800">Users could not be loaded.</p>
      ) : query.data.users.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">No matching accounts.</p>
      ) : (
        <>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-4 py-3 font-semibold">User</th><th className="px-4 py-3 font-semibold">Role</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 text-right font-semibold">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {query.data.users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-4 py-4">
                        <Link className="font-semibold text-slate-900 hover:text-teal-900" href={`/admin/users/${user.id}`}>{user.name}</Link>
                        <p className="mt-1 text-xs text-slate-500">{user.email}</p>
                      </td>
                      <td className="px-4 py-4 text-slate-700">{user.role.toLowerCase()}</td>
                      <td className="px-4 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive ? "bg-teal-50 text-teal-900" : "bg-slate-100 text-slate-700"}`}>
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Button
                          className="h-9 text-xs"
                          disabled={toggle.isPending}
                          onClick={() => changeStatus(user.id, !user.isActive, user.name)}
                          type="button"
                          variant={user.isActive ? "outline" : "default"}
                        >
                          {user.isActive ? "Deactivate" : "Reactivate"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {query.data.pagination.totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-4">
              <button className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:opacity-50" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button">Previous</button>
              <span className="text-sm text-slate-600">Page {page} of {query.data.pagination.totalPages}</span>
              <button className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:opacity-50" disabled={page >= query.data.pagination.totalPages} onClick={() => setPage((current) => current + 1)} type="button">Next</button>
            </div>
          )}
        </>
      )}
    </AdminFrame>
  );
}
