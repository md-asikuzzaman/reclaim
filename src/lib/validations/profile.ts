import { z } from "zod";

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .transform((value) => value || null),
});

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
