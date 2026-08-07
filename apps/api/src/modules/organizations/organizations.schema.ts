import {
  boolean,
  char,
  decimal,
  index,
  int,
  mysqlTable,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

export const organizations = mysqlTable("organizations", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  legalName: varchar("legal_name", { length: 255 }).notNull(),
  displayName: varchar("display_name", { length: 160 }).notNull(),
  registrationNumber: varchar("registration_number", { length: 64 }),
  vatNumber: varchar("vat_number", { length: 64 }),
  countryCode: char("country_code", { length: 2 }).notNull(),
  defaultCurrency: char("default_currency", { length: 3 }).notNull().default("UAH"),
  defaultLanguage: varchar("default_language", { length: 10 }).notNull().default("uk"),
  status: varchar("status", { length: 32 }).notNull().default("active"),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`).onUpdateNow(),
}, table => [
  uniqueIndex("organizations_country_registration_uq").on(table.countryCode, table.registrationNumber),
  uniqueIndex("organizations_country_vat_uq").on(table.countryCode, table.vatNumber),
  index("organizations_display_name_idx").on(table.displayName),
  index("organizations_status_idx").on(table.status),
]);

export const organizationRoles = mysqlTable("organization_roles", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  organizationId: int("organization_id", { unsigned: true }).notNull().references(() => organizations.id, { onDelete: "restrict", onUpdate: "cascade" }),
  roleType: varchar("role_type", { length: 32 }).notNull(),
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, table => [
  uniqueIndex("organization_roles_organization_role_uq").on(table.organizationId, table.roleType),
  index("organization_roles_role_type_idx").on(table.roleType),
]);

export const organizationLocations = mysqlTable("organization_locations", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  organizationId: int("organization_id", { unsigned: true }).notNull().references(() => organizations.id, { onDelete: "restrict", onUpdate: "cascade" }),
  locationName: varchar("location_name", { length: 160 }).notNull(),
  locationType: varchar("location_type", { length: 32 }).notNull(),
  countryCode: char("country_code", { length: 2 }).notNull(),
  administrativeArea1: varchar("administrative_area_1", { length: 120 }),
  administrativeArea2: varchar("administrative_area_2", { length: 120 }),
  city: varchar("city", { length: 120 }).notNull(),
  postalCode: varchar("postal_code", { length: 20 }),
  streetLine1: varchar("street_line_1", { length: 255 }).notNull(),
  streetLine2: varchar("street_line_2", { length: 255 }),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`).onUpdateNow(),
}, table => [
  index("organization_locations_organization_idx").on(table.organizationId),
  index("organization_locations_city_idx").on(table.city),
]);

export const contacts = mysqlTable("contacts", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  organizationId: int("organization_id", { unsigned: true }).notNull().references(() => organizations.id, { onDelete: "restrict", onUpdate: "cascade" }),
  locationId: int("location_id", { unsigned: true }).references(() => organizationLocations.id, { onDelete: "set null", onUpdate: "cascade" }),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  position: varchar("position", { length: 160 }),
  email: varchar("email", { length: 254 }),
  phone: varchar("phone", { length: 32 }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`).onUpdateNow(),
}, table => [
  index("contacts_organization_idx").on(table.organizationId),
  index("contacts_location_idx").on(table.locationId),
  index("contacts_email_idx").on(table.email),
]);

export type Organization = typeof organizations.$inferSelect;
export type NewOrganization = typeof organizations.$inferInsert;
export type OrganizationRole = typeof organizationRoles.$inferSelect;
export type OrganizationLocation = typeof organizationLocations.$inferSelect;
export type Contact = typeof contacts.$inferSelect;
