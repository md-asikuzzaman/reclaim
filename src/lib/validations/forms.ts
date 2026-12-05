import { z } from "zod";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES, MAX_ITEM_IMAGES } from "@/lib/validations/image";
import { profileUpdateSchema } from "@/lib/validations/profile";
import { responseInputSchema } from "@/lib/validations/response";

const formImageSchema = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File,
  "Choose an image file.",
);

export const registerFormSchema = registerSchema
  .extend({ confirmPassword: z.string() })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const itemFormSchema = z
  .object({
    title: z.string().trim().min(3, "Title must be at least 3 characters.").max(100),
    description: z.string().trim().min(10, "Description must be at least 10 characters.").max(3000),
    type: z.enum(["LOST", "FOUND"]),
    category: z.enum([
      "ELECTRONICS",
      "BOOKS",
      "ID_CARDS",
      "KEYS",
      "BAGS",
      "CLOTHING",
      "ACCESSORIES",
      "DOCUMENTS",
      "OTHER",
    ]),
    location: z.string().trim().min(2, "Location must be at least 2 characters.").max(150),
    occurredAt: z.string().min(1, "Choose the date the item was lost or found."),
    images: z
      .array(formImageSchema)
      .max(MAX_ITEM_IMAGES, "You can upload up to 3 images.")
      .refine(
        (files) =>
          files.every(
            (file) =>
              ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number]) &&
              file.size > 0 &&
              file.size <= MAX_IMAGE_SIZE_BYTES,
          ),
        "Use JPEG, PNG, or WEBP images smaller than 5 MB each.",
      ),
    existingImageUrls: z.array(z.url()).max(MAX_ITEM_IMAGES),
  })
  .refine(
    (values) => values.images.length + values.existingImageUrls.length <= MAX_ITEM_IMAGES,
    {
      message: "An item can have up to 3 images.",
      path: ["images"],
    },
  );

export const itemSearchFormSchema = z.object({
  search: z.string().trim().max(100, "Search is limited to 100 characters."),
  type: z.enum(["", "LOST", "FOUND"]),
  category: z.enum([
    "",
    "ELECTRONICS",
    "BOOKS",
    "ID_CARDS",
    "KEYS",
    "BAGS",
    "CLOTHING",
    "ACCESSORIES",
    "DOCUMENTS",
    "OTHER",
  ]),
  status: z.enum(["", "OPEN", "RESOLVED", "CLOSED"]),
});

export const adminUserFilterSchema = z.object({
  search: z.string().max(100),
  status: z.enum(["", "ACTIVE", "INACTIVE"]),
});

export const adminItemFilterSchema = z.object({
  search: z.string().max(100),
  type: z.enum(["", "LOST", "FOUND"]),
  status: z.enum(["", "OPEN", "RESOLVED", "CLOSED"]),
});

export const responseFormSchema = responseInputSchema.extend({
  proofDetails: z.string().trim().max(1000).optional(),
});

export { loginSchema as loginFormSchema, profileUpdateSchema as profileFormSchema };
