"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ItemCard } from "@/components/items/item-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { useItems } from "@/hooks/use-items";
import { itemSearchFormSchema } from "@/lib/validations/forms";
import type { ItemQuery } from "@/lib/validations/item-query";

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

export function ItemsBrowser({ initialType = "" }: { initialType?: TypeFilter }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const form = useForm<z.input<typeof itemSearchFormSchema>>({
    resolver: zodResolver(itemSearchFormSchema),
    defaultValues: {
      search: "",
      type: initialType,
      category: "",
      status: "OPEN",
    },
  });
  const type = useWatch({ control: form.control, name: "type" });
  const category = useWatch({ control: form.control, name: "category" });
  const status = useWatch({ control: form.control, name: "status" });
  const { data, isPending, isError, error } = useItems({
    search,
    type: type || undefined,
    category: category || undefined,
    status: status || undefined,
    page,
    pageSize: 9,
  });

  function applySearch(values: z.output<typeof itemSearchFormSchema>) {
    setPage(1);
    setSearch(values.search);
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link className="text-sm font-medium text-teal-800 hover:underline" href="/">
              Home
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Browse campus items
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Search recent lost and found reports from your campus community.
            </p>
          </div>
          <p className="text-sm text-slate-500">
            {data ? `${data.pagination.totalItems} results` : " "}
          </p>
        </div>

        <section aria-label="Search and filters" className="mt-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <Form {...form}>
            <form className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={form.handleSubmit(applySearch)}>
              <FormField
                control={form.control}
                name="search"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Search items</FormLabel>
                    <FormControl>
                      <Input
                        className="h-10 bg-white"
                        maxLength={100}
                        placeholder="Search title, details, or location"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                className="h-10 px-4"
                type="submit"
              >
                <Search aria-hidden="true" />
                Search
              </Button>
              <div className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value === "ALL" ? "" : value);
                          setPage(1);
                        }}
                        value={field.value || "ALL"}
                      >
                        <FormControl>
                          <SelectTrigger className="h-10 w-full bg-white">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent align="start">
                          <SelectItem value="ALL">Lost and found</SelectItem>
                          <SelectItem value="LOST">Lost</SelectItem>
                          <SelectItem value="FOUND">Found</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value === "ALL" ? "" : value);
                          setPage(1);
                        }}
                        value={field.value || "ALL"}
                      >
                        <FormControl>
                          <SelectTrigger className="h-10 w-full bg-white">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent align="start">
                          {categories.map(([value, label]) => (
                            <SelectItem key={value || "all"} value={value || "ALL"}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value === "ALL" ? "" : value);
                          setPage(1);
                        }}
                        value={field.value || "ALL"}
                      >
                        <FormControl>
                          <SelectTrigger className="h-10 w-full bg-white">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent align="start">
                          <SelectItem value="OPEN">Open</SelectItem>
                          <SelectItem value="RESOLVED">Resolved</SelectItem>
                          <SelectItem value="CLOSED">Closed</SelectItem>
                          <SelectItem value="ALL">All statuses</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>
            </form>
          </Form>
        </section>

        {isPending ? (
          <p aria-live="polite" className="py-16 text-center text-sm text-slate-500">
            Loading items...
          </p>
        ) : isError ? (
          <p role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error instanceof Error ? error.message : "Could not load items. Please try again."}
          </p>
        ) : data.items.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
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
              <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3">
                <Button
                  className="h-9"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  type="button"
                  variant="outline"
                >
                  Previous
                </Button>
                <span aria-live="polite" className="text-sm text-slate-600">
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </span>
                <Button
                  className="h-9"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  type="button"
                  variant="outline"
                >
                  Next
                </Button>
              </nav>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
