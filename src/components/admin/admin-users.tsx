"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { AdminFrame } from "@/components/admin/admin-frame";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminUsers, useSetUserActiveStatus } from "@/hooks/use-admin";
import { adminUserFilterSchema } from "@/lib/validations/forms";

export function AdminUsers() {
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [statusTarget, setStatusTarget] = useState<{
    id: string;
    name: string;
    isActive: boolean;
  } | null>(null);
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

  async function changeStatus() {
    if (!statusTarget) return;
    setError("");
    setNotice("");
    try {
      const isActive = !statusTarget.isActive;
      const user = await toggle.mutateAsync({ id: statusTarget.id, isActive });
      setNotice(`${user.name}'s account was ${isActive ? "reactivated" : "deactivated"}.`);
      setStatusTarget(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The account status could not be updated.");
      setStatusTarget(null);
    }
  }

  return (
    <AdminFrame title="Manage users">
      <Form {...form}>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <FormField
            control={form.control}
            name="search"
            render={({ field }) => (
              <FormItem className="min-w-0">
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
                <Select
                  onValueChange={(value) => {
                    field.onChange(value === "ALL" ? "" : value);
                    setPage(1);
                  }}
                  value={field.value || "ALL"}
                >
                  <FormControl>
                    <SelectTrigger className="h-10 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent align="start">
                    <SelectItem value="ALL">All accounts</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </div>
      </Form>
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-lg border border-teal-200 bg-teal-50 p-3 text-sm text-teal-900">{notice}</p>}
      {query.isPending ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading users...</p>
      ) : query.isError ? (
        <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">Users could not be loaded.</p>
      ) : query.data.users.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">No matching accounts.</p>
      ) : (
        <>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <tr><th className="px-4 py-3 font-semibold">User</th><th className="px-4 py-3 font-semibold">Role</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 text-right font-semibold">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {query.data.users.map((user) => (
                    <tr className="transition-colors hover:bg-slate-50/70" key={user.id}>
                      <td className="px-4 py-4">
                        <Link className="font-semibold text-slate-900 hover:text-teal-900" href={`/admin/users/${user.id}`}>{user.name}</Link>
                        <p className="mt-1 text-xs text-slate-500">{user.email}</p>
                      </td>
                      <td className="px-4 py-4"><Badge variant="outline">{user.role.toLowerCase()}</Badge></td>
                      <td className="px-4 py-4">
                        <Badge className={user.isActive ? "bg-teal-50 text-teal-900 hover:bg-teal-50" : "bg-slate-100 text-slate-700 hover:bg-slate-100"} variant="secondary">
                          {user.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Button
                          className="h-9 text-xs"
                          disabled={toggle.isPending}
                          onClick={() =>
                            setStatusTarget({
                              id: user.id,
                              isActive: user.isActive,
                              name: user.name,
                            })
                          }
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
            <div className="mt-5 flex items-center justify-center gap-3">
              <Button className="h-9" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button" variant="outline">Previous</Button>
              <span className="text-sm text-slate-600">Page {page} of {query.data.pagination.totalPages}</span>
              <Button className="h-9" disabled={page >= query.data.pagination.totalPages} onClick={() => setPage((current) => current + 1)} type="button" variant="outline">Next</Button>
            </div>
          )}
        </>
      )}
      <ConfirmDialog
        confirmLabel={statusTarget?.isActive ? "Deactivate account" : "Reactivate account"}
        description={`Are you sure you want to ${
          statusTarget?.isActive ? "deactivate" : "reactivate"
        } ${statusTarget?.name ?? "this user's"} account?`}
        loading={toggle.isPending}
        onConfirm={() => void changeStatus()}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        open={statusTarget !== null}
        title={`${statusTarget?.isActive ? "Deactivate" : "Reactivate"} user account?`}
      />
    </AdminFrame>
  );
}
