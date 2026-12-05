import { z } from "zod";

export const responseInputSchema = z.object({
  message: z.string().trim().min(10).max(1500),
  proofDetails: z.string().trim().max(1000).optional().transform((value) => value || null),
});

export const responseReviewSchema = z.object({
  status: z.enum(["ACCEPTED", "REJECTED"]),
});

export type ResponseInput = z.infer<typeof responseInputSchema>;
