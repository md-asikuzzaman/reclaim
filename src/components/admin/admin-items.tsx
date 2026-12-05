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
import { useAdminItems, useDeleteAdminItem } from "@/hooks/use-admin";
import { adminItemFilterSchema } from "@/lib/validations/forms";

export function AdminItems() {
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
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

  async function handleDelete() {
    if (!deleteTarget) return;
    setError("");
    setNotice("");
    try {
      const result = await remove.mutateAsync(deleteTarget.id);
      setNotice(result.cleanupWarning ?? "The item post was removed.");
      setDeleteTarget(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The post could not be removed.");
      setDeleteTarget(null);
    }
  }

  return (
    <AdminFrame title="Manage items">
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
                <Select
                  onValueChange={(value) => {
                    field.onChange(value === "ALL" ? "" : value);
                    setPage(1);
                  }}
                  value={field.value || "ALL"}
                >
                  <FormControl>
                    <SelectTrigger className="h-10 w-full bg-white">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent align="start">
                    <SelectItem value="ALL">All types</SelectItem>
                    <SelectItem value="LOST">Lost</SelectItem>
                    <SelectItem value="FOUND">Found</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Filter by status</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value === "ALL" ? "" : value);
                    setPage(1);
                  }}
                  value={field.value || "ALL"}
                >
                  <FormControl>
                    <SelectTrigger className="h-10 w-full bg-white">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent align="start">
                    <SelectItem value="ALL">All statuses</SelectItem>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                    <SelectItem value="CLOSED">Closed</SelectItem>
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
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading posts...</p>
      ) : query.isError ? (
        <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">Posts could not be loaded.</p>
      ) : query.data.items.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">No matching posts.</p>
      ) : (
        <>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <tr><th className="px-4 py-3 font-semibold">Post</th><th className="px-4 py-3 font-semibold">Type</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Posted by</th><th className="px-4 py-3 text-right font-semibold">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {query.data.items.map((item) => (
                    <tr className="transition-colors hover:bg-slate-50/70" key={item.id}>
                      <td className="max-w-xs px-4 py-4">
                        <Link className="font-semibold text-slate-900 hover:text-teal-900" href={`/items/${item.id}`}>{item.title}</Link>
                        <p className="mt-1 truncate text-xs text-slate-500">{item.location}</p>
                      </td>
                      <td className="px-4 py-4">
                        <Badge className={item.type === "LOST" ? "bg-amber-50 text-amber-800 hover:bg-amber-50" : "bg-teal-50 text-teal-900 hover:bg-teal-50"} variant="secondary">{item.type.toLowerCase()}</Badge>
                      </td>
                      <td className="px-4 py-4"><Badge variant={item.status === "OPEN" ? "outline" : "secondary"}>{item.status.toLowerCase()}</Badge></td>
                      <td className="px-4 py-4 text-slate-700">{item.postedBy.name}</td>
                      <td className="px-4 py-4 text-right">
                        <Button className="h-9 text-xs" disabled={remove.isPending} onClick={() => setDeleteTarget({ id: item.id, title: item.title })} type="button" variant="destructive">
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
            <div className="mt-5 flex items-center justify-center gap-3">
              <Button className="h-9" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button" variant="outline">Previous</Button>
              <span className="text-sm text-slate-600">Page {page} of {query.data.pagination.totalPages}</span>
              <Button className="h-9" disabled={page >= query.data.pagination.totalPages} onClick={() => setPage((current) => current + 1)} type="button" variant="outline">Next</Button>
            </div>
          )}
        </>
      )}
      <ConfirmDialog
        confirmLabel="Remove post"
        description={`Delete “${deleteTarget?.title ?? "this post"}” and its responses? This cannot be undone.`}
        loading={remove.isPending}
        onConfirm={() => void handleDelete()}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        open={deleteTarget !== null}
        title="Remove item post?"
      />
    </AdminFrame>
  );
}
