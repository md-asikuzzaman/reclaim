import { z } from "zod";

export const itemQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  type: z.enum(["LOST", "FOUND"]).optional(),
  category: z
    .enum([
      "ELECTRONICS",
      "BOOKS",
      "ID_CARDS",
      "KEYS",
      "BAGS",
      "CLOTHING",
      "ACCESSORIES",
      "DOCUMENTS",
      "OTHER",
    ])
    .optional(),
  status: z.enum(["OPEN", "RESOLVED", "CLOSED"]).optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(9),
});

export type ItemQuery = z.infer<typeof itemQuerySchema>;
