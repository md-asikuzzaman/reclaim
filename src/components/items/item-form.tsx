"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/items/image-upload";
import { useCreateItem, useUpdateItem } from "@/hooks/use-items";
import { itemFormSchema } from "@/lib/validations/forms";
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
        const result = await updateMutation.mutateAsync({
          id: item.id,
          formData,
        });
        if (result.cleanupWarning) {
          form.setValue("existingImageUrls", result.item.imageUrls, {
            shouldDirty: true,
            shouldValidate: true,
          });
          form.setValue("images", [], {
            shouldDirty: true,
            shouldValidate: true,
          });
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
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-10 w-full bg-white">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent align="start">
                    <SelectItem value="LOST">I lost an item</SelectItem>
                    <SelectItem value="FOUND">I found an item</SelectItem>
                  </SelectContent>
                </Select>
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
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-10 w-full bg-white">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent align="start">
                    {categories.map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  A clear photo helps others identify the item. Up to 3 photos.
                </p>
                <FormControl>
                  <ImageUpload
                    disabled={mutation.isPending}
                    existingImageUrls={existingImageUrls}
                    files={images}
                    name={field.name}
                    onBlur={field.onBlur}
                    onExistingImageUrlsChange={(urls) =>
                      form.setValue("existingImageUrls", urls, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    onFilesChange={(files) => field.onChange(files)}
                    inputRef={field.ref}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </section>

        {notice && (
          <p
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
          >
            {notice}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
          <Button
            className="h-10"
            nativeButton={false}
            render={<Link href={item ? `/items/${item.id}` : "/items"} />}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            className="h-10 px-5"
            disabled={mutation.isPending}
            type="submit"
          >
            {mutation.isPending
              ? "Saving item..."
              : item
                ? "Save changes"
                : "Post item"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
