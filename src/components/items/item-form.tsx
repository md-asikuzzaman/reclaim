"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import { useCreateItem, useUpdateItem } from "@/hooks/use-items";
import { itemFormSchema } from "@/lib/validations/forms";
import { ALLOWED_IMAGE_TYPES } from "@/lib/validations/image";
import type { PublicItem } from "@/services/api/item.api";
import { ApiClientError } from "@/services/api/client";

const categories = [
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

const acceptedImageTypes = ALLOWED_IMAGE_TYPES.join(",");

export function ItemForm({ item }: { item?: PublicItem }) {
  const router = useRouter();
  const createMutation = useCreateItem();
  const updateMutation = useUpdateItem();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const mutation = item ? updateMutation : createMutation;
  const form = useForm<
    z.input<typeof itemFormSchema>,
    unknown,
    z.output<typeof itemFormSchema>
  >({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      title: item?.title ?? "",
      description: item?.description ?? "",
      type: item?.type ?? "LOST",
      category: item?.category ?? "OTHER",
      location: item?.location ?? "",
      occurredAt: item?.occurredAt.slice(0, 10) ?? "",
      images: [],
      existingImageUrls: item?.imageUrls ?? [],
    },
  });
  const images = useWatch({ control: form.control, name: "images" });
  const existingImageUrls = useWatch({
    control: form.control,
    name: "existingImageUrls",
  });
  const previews = useMemo(
    () => images.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [images],
  );

  useEffect(() => {
    return () => previews.forEach(({ url }) => URL.revokeObjectURL(url));
  }, [previews]);

  async function handleSubmit(values: z.output<typeof itemFormSchema>) {
    setError("");
    setNotice("");

    const formData = new FormData();
    formData.set("title", values.title);
    formData.set("description", values.description);
    formData.set("type", values.type);
    formData.set("category", values.category);
    formData.set("location", values.location);
    formData.set("occurredAt", values.occurredAt);
    formData.set("existingImageUrls", JSON.stringify(values.existingImageUrls));
    for (const file of values.images) formData.append("images", file);

    try {
      if (item) {
        const result = await updateMutation.mutateAsync({ id: item.id, formData });
        if (result.cleanupWarning) {
          form.setValue("existingImageUrls", result.item.imageUrls, {
            shouldDirty: true,
            shouldValidate: true,
          });
          form.setValue("images", [], { shouldDirty: true, shouldValidate: true });
          setNotice(result.cleanupWarning);
          return;
        }
        router.push(`/items/${item.id}`);
      } else {
        const created = await createMutation.mutateAsync(formData);
        router.push(`/items/${created.id}`);
      }
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof ApiClientError || submitError instanceof Error
          ? submitError.message
          : "Your item could not be saved. Please try again.",
      );
    }
  }

  return (
    <Form {...form}>
      <form className="space-y-6" onSubmit={form.handleSubmit(handleSubmit)}>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Post type</FormLabel>
                <FormControl>
                  <select
                    className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...field}
                  >
                    <option value="LOST">I lost an item</option>
                    <option value="FOUND">I found an item</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <FormControl>
                  <select
                    className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...field}
                  >
                    {categories.map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input
                  className="h-10 bg-white font-normal"
                  placeholder="e.g. Blue notebook near the library"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  className="min-h-32 bg-white font-normal"
                  placeholder="Add details that could help identify the item."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Campus location</FormLabel>
                <FormControl>
                  <Input
                    className="h-10 bg-white font-normal"
                    placeholder="e.g. Student centre, second floor"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="occurredAt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date lost or found</FormLabel>
                <FormControl>
                  <Input
                    className="h-10 bg-white font-normal"
                    max={new Date().toISOString().slice(0, 10)}
                    type="date"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <section aria-label="Item photos" className="space-y-3">
          <FormField
            control={form.control}
            name="images"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Photos</FormLabel>
                <p className="text-xs text-slate-500">
                  Up to 3 JPEG, PNG, or WEBP images. Maximum 5 MB each.
                </p>
                <FormControl>
                  <Input
                    accept={acceptedImageTypes}
                    className="bg-white file:mr-3 file:rounded-md file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-teal-900"
                    multiple
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={(event) =>
                      field.onChange(Array.from(event.target.files ?? []))
                    }
                    ref={field.ref}
                    type="file"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {existingImageUrls.length > 0 && (
            <ul className="grid grid-cols-3 gap-3">
              {existingImageUrls.map((url) => (
                <li className="relative" key={url}>
                  {/* Cloudinary provides a validated secure URL stored on the item. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="Existing item photo" className="aspect-square w-full rounded-lg object-cover" src={url} />
                  <Button
                    aria-label="Remove existing photo"
                    className="absolute right-2 top-2 h-8 bg-white/95 text-xs text-slate-800 shadow hover:bg-red-50 hover:text-red-800"
                    onClick={() =>
                      form.setValue(
                        "existingImageUrls",
                        existingImageUrls.filter((entry) => entry !== url),
                        { shouldDirty: true, shouldValidate: true },
                      )
                    }
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {previews.length > 0 && (
            <ul className="grid grid-cols-3 gap-3">
              {previews.map(({ file, url }) => (
                <li className="relative" key={`${file.name}-${file.lastModified}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={`Preview of ${file.name}`} className="aspect-square w-full rounded-lg object-cover" src={url} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {notice && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{notice}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
          <Link
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
            href={item ? `/items/${item.id}` : "/items"}
          >
            Cancel
          </Link>
          <Button
            className="h-10 rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
            disabled={mutation.isPending}
            type="submit"
          >
            {mutation.isPending
              ? "Saving item and uploading photos..."
              : item
                ? "Save changes"
                : "Post item"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
