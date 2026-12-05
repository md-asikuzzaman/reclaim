"use client";

import Link from "next/link";
import { ItemCard } from "@/components/items/item-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useItems } from "@/hooks/use-items";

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
        <p aria-live="polite" className="py-10 text-center text-sm text-slate-500">
          Loading recent posts...
        </p>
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
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#f7f8f6]">
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-teal-800">
                Your campus, connected
              </p>
              <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                Lost something? Let’s bring it back.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-7 text-slate-600">
                ReClaim helps students report lost belongings, share found items,
                and reconnect with the people who need them.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  className="rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-900"
                  href="/items?type=LOST"
                >
                  Browse lost items
                </Link>
                <Link
                  className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-teal-800 hover:text-teal-900"
                  href="/items?type=FOUND"
                >
                  Browse found items
                </Link>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-[#f7f8f6] p-7 sm:p-9">
              <p className="text-sm font-semibold text-slate-500">A small act can make a big difference</p>
              <p className="mt-4 text-2xl font-semibold leading-9 text-slate-900">
                “I found a wallet near the library. It was back with its owner by lunchtime.”
              </p>
              <p className="mt-6 border-t border-slate-200 pt-5 text-sm text-slate-600">
                Report a find, follow up on a match, and keep campus belongings moving home.
              </p>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <ItemSection type="LOST" />
          <ItemSection type="FOUND" />

          <section className="border-t border-slate-200 py-14">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-teal-800">
                Straightforward by design
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                How ReClaim works
              </h2>
            </div>
            <ol className="mt-8 grid gap-6 sm:grid-cols-3">
              {[
                ["01", "Post a report", "Share what went missing or what you found on campus."],
                ["02", "Find a match", "Browse recent posts and send a response with helpful details."],
                ["03", "Reconnect", "The person who posted reviews responses and arranges a return."],
              ].map(([number, title, description]) => (
                <li className="border-t-2 border-teal-800 pt-4" key={number}>
                  <span className="text-sm font-semibold text-teal-800">{number}</span>
                  <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-14 flex flex-col gap-5 rounded-2xl bg-slate-900 p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div>
              <h2 className="text-xl font-semibold">Have an item to report?</h2>
              <p className="mt-2 text-sm text-slate-300">
                Sign in to post a lost item or help someone by reporting a find.
              </p>
            </div>
            <Link
              className="shrink-0 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-teal-50"
              href="/register"
            >
              Get started
            </Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
