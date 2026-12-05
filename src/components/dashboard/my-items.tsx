"use client";

import Link from "next/link";
import { useState } from "react";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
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
      {error && <p aria-live="polite" className="mt-3 text-sm text-red-700">{error}</p>}
      {response.status === "PENDING" && (
        <div className="mt-4 flex gap-2">
          <button
            className="rounded-md bg-teal-800 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
            disabled={review.isPending}
            onClick={() => submit("ACCEPTED")}
            type="button"
          >
            Accept and resolve
          </button>
          <button
            className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            disabled={review.isPending}
            onClick={() => submit("REJECTED")}
            type="button"
          >
            Reject
          </button>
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

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this post? Any responses to it will also be removed.")) return;
    setActionError("");
    setNotice("");
    try {
      const result = await remove.mutateAsync(id);
      setNotice(result.cleanupWarning ?? "Your item post was deleted.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The item could not be deleted.");
    }
  }

  return (
    <DashboardFrame description="Manage your posts and review responses from other students." title="My posts">
      {(items.isPending || responses.isPending) ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading your posts...</p>
      ) : items.isError || responses.isError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
          Your posts or responses could not be loaded. Please try again.
        </p>
      ) : items.data.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">You have not posted an item yet</h2>
          <p className="mt-2 text-sm text-slate-600">Create a post to let your campus community know what you lost or found.</p>
          <Link className="mt-5 inline-flex rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900" href="/items/new">
            Post an item
          </Link>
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
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.type === "LOST" ? "bg-amber-50 text-amber-800" : "bg-teal-50 text-teal-900"}`}>
                        {item.type.toLowerCase()}
                      </span>
                      <span className="text-xs text-slate-500">{item.status.toLowerCase()}</span>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-slate-900">{item.title}</h2>
                    <p className="mt-1 text-sm text-slate-600">{item.location}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" href={`/items/${item.id}`}>
                      View
                    </Link>
                    {item.status === "OPEN" && (
                      <Link className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" href={`/items/${item.id}/edit`}>
                        Edit
                      </Link>
                    )}
                    <button
                      className="rounded-md border border-red-200 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50 disabled:opacity-60"
                      disabled={remove.isPending}
                      onClick={() => handleDelete(item.id)}
                      type="button"
                    >
                      Delete
                    </button>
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
    </DashboardFrame>
  );
}
