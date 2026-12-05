"use client";

import Link from "next/link";
import { useState } from "react";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMyItems, useReceivedResponses } from "@/hooks/use-dashboard";
import { useDeleteItem } from "@/hooks/use-items";
import { useReviewResponse } from "@/hooks/use-responses";
import type { ReceivedResponse } from "@/services/api/dashboard.api";

function ResponseReview({ response, itemId }: { response: ReceivedResponse; itemId: string }) {
  const review = useReviewResponse(itemId);
  const [error, setError] = useState("");

  async function submit(status: "ACCEPTED" | "REJECTED") {
    setError("");
    try {
      await review.mutateAsync({ responseId: response.id, status });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The response could not be reviewed.");
    }
  }

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">{response.responder.name}</p>
          <p className="mt-1 text-xs text-slate-500">
            {response.responseType === "CLAIM" ? "Claim" : "Found match"} · {response.status.toLowerCase()}
          </p>
        </div>
        <time className="text-xs text-slate-500" dateTime={response.createdAt}>
          {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(response.createdAt))}
        </time>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{response.message}</p>
      {response.proofDetails && (
        <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-600">
          <span className="font-medium text-slate-800">Proof details: </span>
          {response.proofDetails}
        </p>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {response.status === "PENDING" && (
        <div className="mt-4 flex gap-2">
          <Button
            className="h-8 text-xs"
            disabled={review.isPending}
            onClick={() => submit("ACCEPTED")}
            type="button"
          >
            Accept and resolve
          </Button>
          <Button
            className="h-8 text-xs"
            disabled={review.isPending}
            onClick={() => submit("REJECTED")}
            type="button"
            variant="outline"
          >
            Reject
          </Button>
        </div>
      )}
    </li>
  );
}

export function MyItems() {
  const items = useMyItems({ page: 1, pageSize: 24 });
  const responses = useReceivedResponses();
  const remove = useDeleteItem();
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  async function handleDelete(id: string) {
    setActionError("");
    setNotice("");
    try {
      const result = await remove.mutateAsync(id);
      setNotice(result.cleanupWarning ?? "Your item post was deleted.");
      setDeleteTarget(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The item could not be deleted.");
      setDeleteTarget(null);
    }
  }

  return (
    <DashboardFrame title="My posts">
      {(items.isPending || responses.isPending) ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading your posts...</p>
      ) : items.isError || responses.isError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
          Your posts or responses could not be loaded. Please try again.
        </p>
      ) : items.data.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">No posts yet</h2>
          <Button className="mt-5" nativeButton={false} render={<Link href="/items/new" />}>Post an item</Button>
        </div>
      ) : (
        <div className="space-y-5">
          {actionError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{actionError}</p>}
          {notice && <p role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{notice}</p>}
          {items.data.items.map((item) => {
            const itemResponses = responses.data.filter((response) => response.item.id === item.id);
            return (
              <article className="rounded-xl border border-slate-200 bg-white p-5" key={item.id}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={item.type === "LOST" ? "bg-amber-50 text-amber-800 hover:bg-amber-50" : "bg-teal-50 text-teal-900 hover:bg-teal-50"} variant="secondary">
                        {item.type.toLowerCase()}
                      </Badge>
                      <Badge variant={item.status === "OPEN" ? "outline" : "secondary"}>{item.status.toLowerCase()}</Badge>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-slate-900">{item.title}</h2>
                    <p className="mt-1 text-sm text-slate-600">{item.location}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button className="h-8 text-xs" nativeButton={false} render={<Link href={`/items/${item.id}`} />} variant="outline">View</Button>
                    {item.status === "OPEN" && (
                      <Button className="h-8 text-xs" nativeButton={false} render={<Link href={`/items/${item.id}/edit`} />} variant="outline">Edit</Button>
                    )}
                    <Button
                      className="h-8 text-xs"
                      disabled={remove.isPending}
                      onClick={() => setDeleteTarget({ id: item.id, title: item.title })}
                      type="button"
                      variant="destructive"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
                {itemResponses.length > 0 && (
                  <details className="mt-5 border-t border-slate-100 pt-4">
                    <summary className="cursor-pointer text-sm font-semibold text-slate-800">
                      Responses received ({itemResponses.length})
                    </summary>
                    <ul className="mt-4 space-y-3">
                      {itemResponses.map((response) => (
                        <ResponseReview itemId={item.id} key={response.id} response={response} />
                      ))}
                    </ul>
                  </details>
                )}
              </article>
            );
          })}
        </div>
      )}
      <ConfirmDialog
        confirmLabel="Delete post"
        description={`Delete “${deleteTarget?.title ?? "this post"}”? Any responses to it will also be removed.`}
        loading={remove.isPending}
        onConfirm={() => {
          if (deleteTarget) void handleDelete(deleteTarget.id);
        }}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        open={deleteTarget !== null}
        title="Delete item post?"
      />
    </DashboardFrame>
  );
}
