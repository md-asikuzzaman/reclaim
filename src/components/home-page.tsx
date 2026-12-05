"use client";

import Link from "next/link";
import { ArrowRight, CirclePlus, Search, UsersRound } from "lucide-react";
import { useSession } from "next-auth/react";
import { ItemCard } from "@/components/items/item-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useItems } from "@/hooks/use-items";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const howItWorks = [
  { icon: CirclePlus, title: "Report an item", description: "Add a lost or found post with useful details." },
  { icon: Search, title: "Find a match", description: "Browse campus posts and send a response." },
  { icon: UsersRound, title: "Reconnect", description: "Coordinate a safe return with the poster." },
];

function ItemSection({ type }: { type: "LOST" | "FOUND" }) {
  const { data, isPending, isError } = useItems({
    type,
    status: "OPEN",
    page: 1,
    pageSize: 3,
  });
  const label = type === "LOST" ? "Recently lost" : "Recently found";

  return (
    <section className="py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-800">
            {type === "LOST" ? "Looking for something?" : "Found something?"}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {label}
          </h2>
        </div>
        <Link
          className="text-sm font-semibold text-teal-800 hover:underline"
          href={`/items?type=${type}`}
        >
          View all
        </Link>
      </div>
      {isPending ? (
        <div aria-label="Loading recent posts" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white" key={index}>
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
          We could not load recent posts. Please try again later.
        </p>
      ) : data.items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          No open {type.toLowerCase()} posts yet.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((item) => <ItemCard item={item} key={item.id} />)}
        </div>
      )}
    </section>
  );
}

export function HomePage() {
  const { status } = useSession();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-800">
                Campus lost &amp; found
              </p>
              <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.12] tracking-tight text-slate-950 sm:text-5xl">
                Find what’s missing. Return what’s found.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
                One place for your campus to report lost belongings, share found items, and reconnect them with their owners.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button nativeButton={false} render={<Link href="/items?type=LOST" />} size="lg">
                  <Search aria-hidden="true" />
                  Browse lost items
                </Button>
                <Button nativeButton={false} render={<Link href="/items?type=FOUND" />} size="lg" variant="outline">
                  Browse found items
                </Button>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-7">
              <h2 className="text-sm font-semibold text-slate-900">How ReClaim works</h2>
              <ol className="mt-5 space-y-5">
                {howItWorks.map(({ icon: Icon, title, description }, index) => (
                  <li className="flex gap-3" key={title}>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-teal-800">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div className="pt-0.5">
                      <p className="text-sm font-medium text-slate-800">{index + 1}. {title}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ItemSection type="LOST" />
          <ItemSection type="FOUND" />

          {status === "unauthenticated" && (
            <section className="mb-10 flex flex-col gap-5 border-t border-slate-200 py-8 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Have an item to report?</h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Sign in to post a lost item or report something you found.
                </p>
              </div>
              <Button className="shrink-0" nativeButton={false} render={<Link href="/register" />} variant="outline">
                Create an account
                <ArrowRight aria-hidden="true" />
              </Button>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
