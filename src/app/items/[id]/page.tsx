"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ItemCard } from "@/components/items/item-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useItem } from "@/hooks/use-items";

const categoryLabels = {
  ELECTRONICS: "Electronics",
  BOOKS: "Books",
  ID_CARDS: "ID cards",
  KEYS: "Keys",
  BAGS: "Bags",
  CLOTHING: "Clothing",
  ACCESSORIES: "Accessories",
  DOCUMENTS: "Documents",
  OTHER: "Other",
};

export default function ItemDetailsPage() {
  const params = useParams<{ id: string }>();
  const { data: item, isPending, isError, error } = useItem(params.id);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8">
        <Link className="text-sm font-medium text-teal-800 hover:underline" href="/items">
          ← All items
        </Link>
        {isPending ? (
          <p aria-live="polite" className="py-20 text-center text-slate-500">
            Loading item details...
          </p>
        ) : isError ? (
          <div role="alert" className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6">
            <h1 className="font-semibold text-red-900">Could not load this item</h1>
            <p className="mt-2 text-sm text-red-800">
              {error instanceof Error ? error.message : "Please try again later."}
            </p>
          </div>
        ) : (
          <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
              <div className="flex min-h-72 items-center justify-center bg-[#f0f3f1] lg:min-h-[480px]">
                {item.imageUrls[0] ? (
                  // External image URLs are user-provided and not configured in next/image yet.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt={item.title}
                    className="h-full max-h-[560px] w-full object-cover"
                    src={item.imageUrls[0]}
                  />
                ) : (
                  <p className="text-sm text-slate-500">No image was provided</p>
                )}
              </div>
              <div className="p-6 sm:p-8 lg:p-10">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  item.type === "LOST" ? "bg-amber-50 text-amber-800" : "bg-teal-50 text-teal-900"
                }`}>
                  {item.type === "LOST" ? "Lost item" : "Found item"}
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                  {item.title}
                </h1>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {item.description}
                </p>
                <dl className="mt-7 space-y-4 border-t border-slate-200 pt-6 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Category</dt>
                    <dd className="font-medium text-slate-900">{categoryLabels[item.category]}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Location</dt>
                    <dd className="text-right font-medium text-slate-900">{item.location}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Date</dt>
                    <dd className="font-medium text-slate-900">
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(new Date(item.occurredAt))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Status</dt>
                    <dd className="font-medium text-slate-900">{item.status.toLowerCase()}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Posted by</dt>
                    <dd className="font-medium text-slate-900">{item.postedBy.name}</dd>
                  </div>
                </dl>
                {item.status === "OPEN" && (
                  <div className="mt-8 border-t border-slate-200 pt-6">
                    <p className="text-sm text-slate-600">
                      Think you can help? Sign in to send a response to the person who posted this item.
                    </p>
                    <Link
                      className="mt-4 inline-flex rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-900"
                      href={`/login?callbackUrl=${encodeURIComponent(`/items/${item.id}`)}`}
                    >
                      {item.type === "FOUND" ? "Claim this item" : "I found this item"}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </article>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
