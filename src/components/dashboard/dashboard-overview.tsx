"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, MessageSquare } from "lucide-react";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
import { useDashboardSummary } from "@/hooks/use-dashboard";
import { Button } from "@/components/ui/button";

export function DashboardOverview() {
  const { data, isPending, isError } = useDashboardSummary();

  return (
    <DashboardFrame title="Overview">
      {isPending ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">
          Loading your dashboard...
        </p>
      ) : isError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
          Your dashboard could not be loaded. Please try again.
        </p>
      ) : (
        <>
          <section aria-label="Post statistics" className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Total posts", count: data.counts.total, icon: FileText },
              { label: "Open posts", count: data.counts.open, icon: MessageSquare },
              { label: "Resolved posts", count: data.counts.resolved, icon: CheckCircle2 },
            ].map(({ label, count, icon: Icon }) => (
              <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5" key={label}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <span className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">{count}</p>
              </article>
            ))}
          </section>

          <section className="mt-7 grid gap-6 lg:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Recent posts</h2>
                <Button nativeButton={false} render={<Link href="/dashboard/items" />} size="sm" variant="ghost">
                  View all <ArrowRight aria-hidden="true" />
                </Button>
              </div>
              {data.recentItems.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-600">
                  No posts yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                  {data.recentItems.map((item) => (
                    <li className="flex items-center justify-between gap-4 p-4" key={item.id}>
                      <Link className="min-w-0" href={`/items/${item.id}`}>
                        <span className="block truncate text-sm font-semibold text-slate-900 hover:text-teal-900">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-xs text-slate-500">
                          {item.type.toLowerCase()} · {item.status.toLowerCase()}
                        </span>
                      </Link>
                      <time className="shrink-0 text-xs text-slate-500" dateTime={item.createdAt}>
                        {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(item.createdAt))}
                      </time>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Recent responses</h2>
                <Button nativeButton={false} render={<Link href="/dashboard/responses" />} size="sm" variant="ghost">
                  View all <ArrowRight aria-hidden="true" />
                </Button>
              </div>
              {data.recentResponses.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-600">
                  No responses yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                  {data.recentResponses.map((response) => (
                    <li className="p-4" key={response.id}>
                      <Link className="text-sm font-semibold text-slate-900 hover:text-teal-900" href={`/items/${response.item.id}`}>
                        {response.item.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-600">
                        {response.responderId === response.item.postedById
                          ? `Response from ${response.responder.name}`
                          : `Your ${response.responseType === "CLAIM" ? "claim" : "found match"}`}{" "}
                        · {response.status.toLowerCase()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </>
      )}
    </DashboardFrame>
  );
}
