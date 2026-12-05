"use client";

import Link from "next/link";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
import { useMyResponses } from "@/hooks/use-responses";
import { Badge } from "@/components/ui/badge";

export function MyResponses() {
  const { data: responses, isPending, isError } = useMyResponses();

  return (
    <DashboardFrame title="My responses">
      {isPending ? (
        <p aria-live="polite" className="py-16 text-center text-slate-500">Loading your responses...</p>
      ) : isError ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">Your responses could not be loaded. Please try again.</p>
      ) : responses.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          You have not sent a response yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {responses.map((response) => (
            <li className="rounded-xl border border-slate-200 bg-white p-5" key={response.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link className="font-semibold text-slate-900 hover:text-teal-900" href={`/items/${response.item.id}`}>
                    {response.item.title}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    {response.responseType === "CLAIM" ? "Claim" : "Found match"} · {response.item.type.toLowerCase()}
                  </p>
                </div>
                <Badge className={
                  response.status === "ACCEPTED" ? "bg-teal-50 text-teal-900 hover:bg-teal-50" :
                  response.status === "REJECTED" ? "bg-slate-100 text-slate-700 hover:bg-slate-100" :
                  "bg-amber-50 text-amber-800 hover:bg-amber-50"
                } variant="secondary">
                  {response.status.toLowerCase()}
                </Badge>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{response.message}</p>
              <time className="mt-3 block text-xs text-slate-500" dateTime={response.createdAt}>
                Sent {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(response.createdAt))}
              </time>
            </li>
          ))}
        </ul>
      )}
    </DashboardFrame>
  );
}
