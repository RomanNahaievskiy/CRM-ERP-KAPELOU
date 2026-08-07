import { z } from "zod";

export * from "./organizations.js";
export * from "./auth.js";

export const healthResponseSchema = z.object({
  ok: z.boolean(),
  service: z.string(),
  database: z.object({
    configured: z.boolean(),
    connected: z.boolean(),
  }),
  timestamp: z.iso.datetime(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
