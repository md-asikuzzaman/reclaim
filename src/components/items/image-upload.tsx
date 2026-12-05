"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_ITEM_IMAGES,
} from "@/lib/validations/image";

type ImageUploadProps = Pick<
  React.ComponentProps<"input">,
  "id" | "name" | "onBlur" | "aria-describedby" | "aria-invalid"
> & {
  files: File[];
  existingImageUrls: string[];
  onFilesChange: (files: File[]) => void;
  onExistingImageUrlsChange: (urls: string[]) => void;
  inputRef?: (element: HTMLInputElement | null) => void;
  disabled?: boolean;
};

export function ImageUpload({
  id,
  name,
  onBlur,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  files,
  existingImageUrls,
  onFilesChange,
  onExistingImageUrlsChange,
  inputRef,
  disabled = false,
}: ImageUploadProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [selectionError, setSelectionError] = useState("");
  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );
  const imageCount = existingImageUrls.length + files.length;
  const remainingSlots = MAX_ITEM_IMAGES - imageCount;

  useEffect(() => {
    return () => previews.forEach(({ url }) => URL.revokeObjectURL(url));
  }, [previews]);

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setSelectionError("");
    if (selected.length === 0) return;

    const invalidFile = selected.find(
      (file) =>
        !ALLOWED_IMAGE_TYPES.includes(
          file.type as (typeof ALLOWED_IMAGE_TYPES)[number],
        ) ||
        file.size === 0 ||
        file.size > MAX_IMAGE_SIZE_BYTES,
    );
    if (invalidFile) {
      setSelectionError("Use JPEG, PNG, or WEBP images smaller than 5 MB each.");
      return;
    }

    if (selected.length > remainingSlots) {
      setSelectionError(
        `You can add ${remainingSlots} more ${remainingSlots === 1 ? "image" : "images"}.`,
      );
      return;
    }

    onFilesChange([...files, ...selected]);
  }

  function removeFile(index: number) {
    setSelectionError("");
    onFilesChange(files.filter((_, fileIndex) => fileIndex !== index));
  }

  function removeExistingImage(url: string) {
    setSelectionError("");
    onExistingImageUrlsChange(existingImageUrls.filter((imageUrl) => imageUrl !== url));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4">
        <div>
          <p className="text-sm font-medium text-slate-800">Add photos</p>
          <p className="mt-1 text-xs text-slate-500">
            JPEG, PNG, or WEBP · up to 5 MB each
          </p>
        </div>
        <Button
          disabled={disabled || remainingSlots <= 0}
          onClick={() => fileInput.current?.click()}
          type="button"
          variant="outline"
        >
          {disabled ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <ImagePlus aria-hidden="true" />
          )}
          {disabled ? "Uploading…" : "Choose photos"}
        </Button>
        <Input
          accept={ALLOWED_IMAGE_TYPES.join(",")}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          className="sr-only"
          disabled={disabled || remainingSlots <= 0}
          id={id}
          multiple
          name={name}
          onBlur={onBlur}
          onChange={handleSelect}
          ref={(element) => {
            fileInput.current = element;
            inputRef?.(element);
          }}
          type="file"
        />
      </div>
      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
        <span>
          {remainingSlots > 0
            ? `${imageCount} of ${MAX_ITEM_IMAGES} photos selected`
            : `Maximum of ${MAX_ITEM_IMAGES} photos reached`}
        </span>
        <span>Photos are optional</span>
      </div>
      {selectionError && (
        <p aria-live="polite" className="text-sm text-destructive">
          {selectionError}
        </p>
      )}
      {imageCount > 0 && (
        <ul aria-label="Selected photos" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {existingImageUrls.map((url, index) => (
            <li className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white" key={url}>
              {/* Cloudinary provides a validated secure URL stored on the item. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={`Existing item photo ${index + 1}`} className="aspect-square w-full object-cover" src={url} />
              <Button
                aria-label={`Remove existing photo ${index + 1}`}
                className="absolute right-2 top-2 bg-white/95 shadow-sm"
                onClick={() => removeExistingImage(url)}
                size="icon-sm"
                title="Remove photo"
                type="button"
                variant="outline"
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          ))}
          {previews.map(({ file, url }, index) => (
            <li className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white" key={`${file.name}-${file.lastModified}-${index}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={`Preview of ${file.name}`} className="aspect-square w-full object-cover" src={url} />
              <Button
                aria-label={`Remove ${file.name}`}
                className="absolute right-2 top-2 bg-white/95 shadow-sm"
                onClick={() => removeFile(index)}
                size="icon-sm"
                title="Remove photo"
                type="button"
                variant="outline"
              >
                <X aria-hidden="true" />
              </Button>
              <span className="absolute inset-x-0 bottom-0 truncate bg-slate-950/65 px-2 py-1 text-xs text-white">
                {file.name}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
