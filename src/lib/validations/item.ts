import { ItemCategory, ItemType } from "@prisma/client";
import { z } from "zod";

export const itemInputSchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(3000),
  type: z.enum(ItemType),
  category: z.enum(ItemCategory),
  location: z.string().trim().min(2).max(150),
  occurredAt: z.coerce.date(),
});

export const existingImageUrlsSchema = z.array(z.string().url()).max(3);

export const MAX_ITEM_IMAGES = 3;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type ItemInput = z.infer<typeof itemInputSchema>;
