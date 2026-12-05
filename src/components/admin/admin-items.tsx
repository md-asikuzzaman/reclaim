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
import { useAdminItems, useDeleteAdminItem } from "@/hooks/use-admin";
import { adminItemFilterSchema } from "@/lib/validations/forms";

export function AdminItems() {
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const form = useForm<
    z.input<typeof adminItemFilterSchema>,
    unknown,
    z.output<typeof adminItemFilterSchema>
  >({
    resolver: zodResolver(adminItemFilterSchema),
    defaultValues: { search: "", type: "", status: "" },
  });
  const search = useWatch({ control: form.control, name: "search" });
  const type = useWatch({ control: form.control, name: "type" });
  const status = useWatch({ control: form.control, name: "status" });
  const query = useAdminItems({
    search,
    type: type || undefined,
    status: status || undefined,
    page,
    pageSize: 12,
  });
  const remove = useDeleteAdminItem();

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete “${title}” and its responses? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      const result = await remove.mutateAsync(id);
      setNotice(result.cleanupWarning ?? "The item post was removed.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The post could not be removed.");
    }
  }

  return (
    <AdminFrame description="Review reports across the campus and remove inappropriate posts." title="Manage items">
      <Form {...form}>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <FormField
            control={form.control}
            name="search"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Search item posts</FormLabel>
                <FormControl>
                  <Input
                    className="h-10 bg-white"
                    maxLength={100}
                    placeholder="Search title, details, or location"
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
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Filter by type</FormLabel>
                <FormControl>
                  <select
                    className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      setPage(1);
                    }}
                  >
                    <option value="">All types</option>
                    <option value="LOST">Lost</option>
                    <option value="FOUND">Found</option>
                  </select>
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Filter by status</FormLabel>
                <FormControl>
                  <select
                    className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      setPage(1);
                    }}
                  >
                    <option value="">All statuses</option>
                    <option value="OPEN">Open</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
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
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading posts...</p>
      ) : query.isError ? (
        <p role="alert" className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-800">Posts could not be loaded.</p>
      ) : query.data.items.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">No matching posts.</p>
      ) : (
        <>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-4 py-3 font-semibold">Post</th><th className="px-4 py-3 font-semibold">Type</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Posted by</th><th className="px-4 py-3 text-right font-semibold">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {query.data.items.map((item) => (
                    <tr key={item.id}>
                      <td className="max-w-xs px-4 py-4">
                        <Link className="font-semibold text-slate-900 hover:text-teal-900" href={`/items/${item.id}`}>{item.title}</Link>
                        <p className="mt-1 truncate text-xs text-slate-500">{item.location}</p>
                      </td>
                      <td className="px-4 py-4 text-slate-700">{item.type.toLowerCase()}</td>
                      <td className="px-4 py-4 text-slate-700">{item.status.toLowerCase()}</td>
                      <td className="px-4 py-4 text-slate-700">{item.postedBy.name}</td>
                      <td className="px-4 py-4 text-right">
                        <Button className="h-9 text-xs" disabled={remove.isPending} onClick={() => handleDelete(item.id, item.title)} type="button" variant="destructive">
                          Remove post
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
