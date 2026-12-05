"use client";

import Link from "next/link";
import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { ItemCard } from "@/components/items/item-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useItems } from "@/hooks/use-items";
import { itemQuerySchema, type ItemQuery } from "@/lib/validations/item-query";

const categories = [
  ["", "All categories"],
  ["ELECTRONICS", "Electronics"],
  ["BOOKS", "Books"],
  ["ID_CARDS", "ID cards"],
  ["KEYS", "Keys"],
  ["BAGS", "Bags"],
  ["CLOTHING", "Clothing"],
  ["ACCESSORIES", "Accessories"],
  ["DOCUMENTS", "Documents"],
  ["OTHER", "Other"],
] as const;

type TypeFilter = NonNullable<ItemQuery["type"]> | "";
type CategoryFilter = NonNullable<ItemQuery["category"]> | "";
type StatusFilter = NonNullable<ItemQuery["status"]> | "";

export function ItemsBrowser({ initialType = "" }: { initialType?: TypeFilter }) {
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [type, setType] = useState<TypeFilter>(initialType);
  const [category, setCategory] = useState<CategoryFilter>("");
  const [status, setStatus] = useState<StatusFilter>("OPEN");
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error } = useItems({
    search,
    type: type || undefined,
    category: category || undefined,
    status: status || undefined,
    page,
    pageSize: 9,
  });

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function updateFilter<T extends string>(
    setter: Dispatch<SetStateAction<T>>,
    value: T,
  ) {
    setter(value);
    setPage(1);
  }

  function updateType(value: string) {
    const parsed = itemQuerySchema.shape.type.safeParse(value);
    updateFilter(setType, parsed.success ? parsed.data ?? "" : "");
  }

  function updateCategory(value: string) {
    const parsed = itemQuerySchema.shape.category.safeParse(value);
    updateFilter(setCategory, parsed.success ? parsed.data ?? "" : "");
  }

  function updateStatus(value: string) {
    const parsed = itemQuerySchema.shape.status.safeParse(value);
    updateFilter(setStatus, parsed.success ? parsed.data ?? "" : "");
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link className="text-sm font-medium text-teal-800 hover:underline" href="/">
              Home
            </Link>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              Browse campus items
            </h1>
            <p className="mt-2 text-slate-600">
              Search recent lost and found reports from your campus community.
            </p>
          </div>
          <p className="text-sm text-slate-500">
            {data ? `${data.pagination.totalItems} results` : " "}
          </p>
        </div>

        <section aria-label="Search and filters" className="mt-8 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <form className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={applySearch}>
            <label className="sr-only" htmlFor="item-search">Search items</label>
            <input
              className="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
              id="item-search"
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search title, details, or location"
              value={searchInput}
            />
            <button
              className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-900"
              type="submit"
            >
              Search
            </button>
          </form>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="text-sm font-medium text-slate-700">
              Type
              <select
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
                onChange={(event) => updateType(event.target.value)}
                value={type}
              >
                <option value="">Lost and found</option>
                <option value="LOST">Lost</option>
                <option value="FOUND">Found</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Category
              <select
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
                onChange={(event) => updateCategory(event.target.value)}
                value={category}
              >
                {categories.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Status
              <select
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
                onChange={(event) => updateStatus(event.target.value)}
                value={status}
              >
                <option value="OPEN">Open</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
                <option value="">All statuses</option>
              </select>
            </label>
          </div>
        </section>

        {isPending ? (
          <p aria-live="polite" className="py-20 text-center text-slate-500">
            Loading items...
          </p>
        ) : isError ? (
          <p role="alert" className="mt-8 rounded-lg bg-red-50 p-4 text-sm text-red-800">
            {error instanceof Error ? error.message : "Could not load items. Please try again."}
          </p>
        ) : data.items.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <h2 className="font-semibold text-slate-900">No matching items</h2>
            <p className="mt-2 text-sm text-slate-600">
              Try different search words or broaden your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((item) => <ItemCard item={item} key={item.id} />)}
            </div>
            {data.pagination.totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4">
                <button
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  type="button"
                >
                  Previous
                </button>
                <span aria-live="polite" className="text-sm text-slate-600">
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </span>
                <button
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  type="button"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
