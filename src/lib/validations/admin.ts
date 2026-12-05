import { z } from "zod";

export const adminUserQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const userActiveSchema = z.object({
  isActive: z.boolean(),
});

export type AdminUserQuery = z.infer<typeof adminUserQuerySchema>;
