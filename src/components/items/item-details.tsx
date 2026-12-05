"use client";

import Link from "next/link";
import { CalendarDays, ImageIcon, MapPin, Tag, UserRound } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ResponseForm } from "@/components/items/response-form";
import { useItem } from "@/hooks/use-items";
import { Badge } from "@/components/ui/badge";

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

export function ItemDetails({ id }: { id: string }) {
  const { data: item, isPending, isError, error } = useItem(id);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          className="text-sm font-medium text-slate-600 hover:text-teal-800"
          href="/items"
        >
          All items
        </Link>
        {isPending ? (
          <p aria-live="polite" className="py-20 text-center text-slate-500">
            Loading item details...
          </p>
        ) : isError ? (
          <div
            role="alert"
            className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6"
          >
            <h1 className="font-semibold text-red-900">
              Could not load this item
            </h1>
            <p className="mt-2 text-sm text-red-800">
              {error instanceof Error
                ? error.message
                : "Please try again later."}
            </p>
          </div>
        ) : (
          <article className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
              <div className="bg-slate-50 p-4 sm:p-6">
                {item.imageUrls.length > 0 ? (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {item.imageUrls.map((url, index) => (
                      <li
                        className={`flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white ${index === 0 && item.imageUrls.length > 1 ? "sm:col-span-2" : ""}`}
                        key={url}
                      >
                        {/* Cloudinary provides secure URLs stored on the item. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt={`${item.title}, photo ${index + 1}`}
                          className="h-full w-full object-contain"
                          src={url}
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex min-h-72 flex-col items-center justify-center gap-2 text-slate-400 lg:min-h-[480px]">
                    <ImageIcon
                      aria-hidden="true"
                      className="size-9 stroke-[1.4]"
                    />
                    <p className="text-sm">No image provided</p>
                  </div>
                )}
              </div>
              <div className="p-5 sm:p-7 lg:p-9">
                <Badge
                  className={
                    item.type === "LOST"
                      ? "bg-amber-50 text-amber-800 hover:bg-amber-50"
                      : "bg-teal-50 text-teal-900 hover:bg-teal-50"
                  }
                  variant="secondary"
                >
                  {item.type === "LOST" ? "Lost item" : "Found item"}
                </Badge>
                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  {item.title}
                </h1>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {item.description}
                </p>
                <dl className="mt-7 space-y-4 border-t border-slate-200 pt-6 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="flex items-center gap-2 text-slate-500">
                      <Tag aria-hidden="true" className="size-4" />
                      Category
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {categoryLabels[item.category]}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="flex items-center gap-2 text-slate-500">
                      <MapPin aria-hidden="true" className="size-4" />
                      Location
                    </dt>
                    <dd className="text-right font-medium text-slate-900">
                      {item.location}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="flex items-center gap-2 text-slate-500">
                      <CalendarDays aria-hidden="true" className="size-4" />
                      Date
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(new Date(item.occurredAt))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Status</dt>
                    <dd>
                      <Badge
                        variant={
                          item.status === "OPEN" ? "outline" : "secondary"
                        }
                      >
                        {item.status.toLowerCase()}
                      </Badge>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="flex items-center gap-2 text-slate-500">
                      <UserRound aria-hidden="true" className="size-4" />
                      Posted by
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {item.postedBy.name}
                    </dd>
                  </div>
                </dl>
                {item.status === "OPEN" && (
                  <div className="mt-8 border-t border-slate-200 pt-6">
                    <p className="text-sm text-slate-600">
                      Think you can help? Send a response to the person who
                      posted this item.
                    </p>
                    <ResponseForm
                      itemId={item.id}
                      itemType={item.type}
                      ownerId={item.postedBy.id}
                    />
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
