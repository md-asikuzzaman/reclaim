"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PublicItem } from "@/services/api/item.api";
import { ApiClientError } from "@/services/api/client";
import { useCreateItem, useUpdateItem } from "@/hooks/use-items";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/validations/item";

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
  const [images, setImages] = useState<File[]>([]);
  const [keptImageUrls, setKeptImageUrls] = useState<string[]>(
    item?.imageUrls ?? [],
  );
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const mutation = item ? updateMutation : createMutation;
  const previews = useMemo(
    () => images.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [images],
  );

  useEffect(() => {
    return () => previews.forEach(({ url }) => URL.revokeObjectURL(url));
  }, [previews]);

  function chooseImages(files: FileList | null) {
    if (!files) return;
    const selected = Array.from(files);

    if (selected.some((file) => !ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number]))) {
      setError("Choose JPEG, PNG, or WEBP images only.");
      return;
    }

    if (selected.some((file) => file.size === 0 || file.size > MAX_IMAGE_SIZE_BYTES)) {
      setError("Each image must be smaller than 5 MB.");
      return;
    }

    if (selected.length + keptImageUrls.length > 3) {
      setError("An item can have up to 3 images. Remove an existing image first.");
      return;
    }

    setError("");
    setImages(selected);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const formData = new FormData(event.currentTarget);

    if (images.length + keptImageUrls.length > 3) {
      setError("An item can have up to 3 images.");
      return;
    }

    for (const file of images) formData.append("images", file);

    try {
      if (item) {
        formData.set("existingImageUrls", JSON.stringify(keptImageUrls));
        const result = await updateMutation.mutateAsync({ id: item.id, formData });
        if (result.cleanupWarning) {
          setKeptImageUrls(result.item.imageUrls);
          setImages([]);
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
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-slate-700">
          Post type
          <select
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
            defaultValue={item?.type ?? "LOST"}
            name="type"
          >
            <option value="LOST">I lost an item</option>
            <option value="FOUND">I found an item</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          Category
          <select
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
            defaultValue={item?.category ?? "OTHER"}
            name="category"
          >
            {categories.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Title
        <Input
          className="h-10 bg-white font-normal"
          defaultValue={item?.title}
          maxLength={100}
          minLength={3}
          name="title"
          placeholder="e.g. Blue notebook near the library"
          required
        />
      </label>

      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Description
        <Textarea
          className="min-h-32 bg-white font-normal"
          defaultValue={item?.description}
          maxLength={3000}
          minLength={10}
          name="description"
          placeholder="Add details that could help identify the item."
          required
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-slate-700">
          Campus location
          <Input
            className="h-10 bg-white font-normal"
            defaultValue={item?.location}
            maxLength={150}
            minLength={2}
            name="location"
            placeholder="e.g. Student centre, second floor"
            required
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          Date lost or found
          <Input
            className="h-10 bg-white font-normal"
            defaultValue={item?.occurredAt.slice(0, 10)}
            max={new Date().toISOString().slice(0, 10)}
            name="occurredAt"
            required
            type="date"
          />
        </label>
      </div>

      <section aria-label="Item photos" className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Photos</h2>
          <p className="mt-1 text-xs text-slate-500">
            Up to 3 JPEG, PNG, or WEBP images. Maximum 5 MB each.
          </p>
        </div>
        {keptImageUrls.length > 0 && (
          <ul className="grid grid-cols-3 gap-3">
            {keptImageUrls.map((url) => (
              <li className="relative" key={url}>
                {/* Cloudinary provides a validated secure URL stored on the item. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="Existing item photo" className="aspect-square w-full rounded-lg object-cover" src={url} />
                <button
                  aria-label="Remove existing photo"
                  className="absolute right-2 top-2 rounded-md bg-white/95 px-2 py-1 text-xs font-medium text-slate-800 shadow hover:bg-red-50 hover:text-red-800"
                  onClick={() => setKeptImageUrls((current) => current.filter((entry) => entry !== url))}
                  type="button"
                >
                  Remove
                </button>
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
        <input
          accept={acceptedImageTypes}
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-teal-900"
          multiple
          onChange={(event) => chooseImages(event.target.files)}
          type="file"
        />
      </section>

      {notice && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{notice}</p>}
      {error && <p aria-live="polite" className="text-sm text-red-700">{error}</p>}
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
  );
}
