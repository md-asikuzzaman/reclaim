"use client";

import Link from "next/link";
import { ItemForm } from "@/components/items/item-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useItem } from "@/hooks/use-items";

export function ItemEdit({ id, userId }: { id: string; userId: string }) {
  const { data: item, isPending, isError, error } = useItem(id);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8">
        <Link className="text-sm font-medium text-teal-800 hover:underline" href={`/items/${id}`}>
          ← Back to item
        </Link>
        {isPending ? (
          <p aria-live="polite" className="py-16 text-center text-slate-500">
            Loading your item...
          </p>
        ) : isError || !item ? (
          <p role="alert" className="mt-7 rounded-lg bg-red-50 p-4 text-sm text-red-800">
            {error instanceof Error ? error.message : "This item could not be found."}
          </p>
        ) : item.postedBy.id !== userId ? (
          <p role="alert" className="mt-7 rounded-lg bg-red-50 p-4 text-sm text-red-800">
            You can only edit item posts you created.
          </p>
        ) : (
          <>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Edit your item post
            </h1>
            <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
              <ItemForm item={item} />
            </section>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
