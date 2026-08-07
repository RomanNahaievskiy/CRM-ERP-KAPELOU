import { z } from "zod";

export const organizationStatusSchema = z.enum(["active", "inactive", "blocked"]);
export const organizationRoleTypeSchema = z.enum(["customer", "supplier", "partner", "contractor", "manufacturer"]);
export const organizationLocationTypeSchema = z.enum(["headquarters", "office", "warehouse", "factory", "service_site", "other"]);

export const createOrganizationSchema = z.object({
  legalName: z.string().trim().min(2).max(255),
  displayName: z.string().trim().min(2).max(160),
  registrationNumber: z.string().trim().min(1).max(64).optional(),
  vatNumber: z.string().trim().min(1).max(64).optional(),
  countryCode: z.string().trim().length(2).transform(value => value.toUpperCase()),
  defaultCurrency: z.string().trim().length(3).transform(value => value.toUpperCase()).default("UAH"),
  defaultLanguage: z.string().trim().min(2).max(10).default("uk"),
  roles: z.array(organizationRoleTypeSchema).min(1),
});

export const createOrganizationLocationSchema = z.object({
  organizationId: z.number().int().positive(),
  locationName: z.string().trim().min(2).max(160),
  locationType: organizationLocationTypeSchema,
  countryCode: z.string().trim().length(2).transform(value => value.toUpperCase()),
  administrativeArea1: z.string().trim().max(120).optional(),
  administrativeArea2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(1).max(120),
  postalCode: z.string().trim().max(20).optional(),
  streetLine1: z.string().trim().min(1).max(255),
  streetLine2: z.string().trim().max(255).optional(),
  latitude: z.string().regex(/^-?\d{1,3}(\.\d{1,7})?$/).optional(),
  longitude: z.string().regex(/^-?\d{1,3}(\.\d{1,7})?$/).optional(),
});

export const createContactSchema = z.object({
  organizationId: z.number().int().positive(),
  locationId: z.number().int().positive().optional(),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  position: z.string().trim().max(160).optional(),
  email: z.email().max(254).optional(),
  phone: z.string().trim().min(5).max(32).optional(),
}).refine(value => value.email || value.phone, { message: "Email or phone is required", path: ["email"] });

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type CreateOrganizationLocationInput = z.infer<typeof createOrganizationLocationSchema>;
export type CreateContactInput = z.infer<typeof createContactSchema>;
