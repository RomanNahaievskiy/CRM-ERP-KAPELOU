import { z } from "zod";

export const loginSchema = z.object({
  email: z.email().max(254).transform(value => value.trim().toLowerCase()),
  password: z.string().min(8).max(128),
});

export const currentUserSchema = z.object({
  id: z.number().int().positive(),
  organizationId: z.number().int().positive().nullable(),
  email: z.email(),
  firstName: z.string(),
  lastName: z.string(),
  locale: z.string(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
});

export const loginResponseSchema = z.object({ user: currentUserSchema });
export const requestPasswordResetSchema = z.object({
  email: z.email().max(254).transform(value => value.trim().toLowerCase()),
});
export const confirmPasswordResetSchema = z.object({
  token: z.string().min(32).max(128),
  password: z.string().min(12).max(128),
});
export type LoginInput = z.infer<typeof loginSchema>;
export type CurrentUser = z.infer<typeof currentUserSchema>;
