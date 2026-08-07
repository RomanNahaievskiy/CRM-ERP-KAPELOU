import { sql } from "drizzle-orm";
import { boolean, datetime, index, int, mysqlTable, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
import { organizations } from "../organizations/organizations.schema.js";

export const users = mysqlTable("users", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  organizationId: int("organization_id", { unsigned: true }).references(() => organizations.id, { onDelete: "restrict", onUpdate: "cascade" }),
  email: varchar("email", { length: 254 }).notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  locale: varchar("locale", { length: 10 }).notNull().default("uk"),
  status: varchar("status", { length: 32 }).notNull().default("active"),
  lastLoginAt: datetime("last_login_at"),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`).onUpdateNow(),
}, table => [
  uniqueIndex("users_email_uq").on(table.email),
  index("users_organization_idx").on(table.organizationId),
  index("users_status_idx").on(table.status),
]);

export const roles = mysqlTable("roles", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  code: varchar("code", { length: 64 }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  scope: varchar("scope", { length: 32 }).notNull(),
  isSystem: boolean("is_system").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`).onUpdateNow(),
}, table => [uniqueIndex("roles_code_uq").on(table.code)]);

export const permissions = mysqlTable("permissions", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  code: varchar("code", { length: 100 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  description: varchar("description", { length: 500 }),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, table => [uniqueIndex("permissions_code_uq").on(table.code)]);

export const userRoles = mysqlTable("user_roles", {
  userId: int("user_id", { unsigned: true }).notNull().references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" }),
  roleId: int("role_id", { unsigned: true }).notNull().references(() => roles.id, { onDelete: "restrict", onUpdate: "cascade" }),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, table => [
  uniqueIndex("user_roles_user_role_uq").on(table.userId, table.roleId),
  index("user_roles_role_idx").on(table.roleId),
]);

export const rolePermissions = mysqlTable("role_permissions", {
  roleId: int("role_id", { unsigned: true }).notNull().references(() => roles.id, { onDelete: "cascade", onUpdate: "cascade" }),
  permissionId: int("permission_id", { unsigned: true }).notNull().references(() => permissions.id, { onDelete: "cascade", onUpdate: "cascade" }),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, table => [
  uniqueIndex("role_permissions_role_permission_uq").on(table.roleId, table.permissionId),
  index("role_permissions_permission_idx").on(table.permissionId),
]);

export const userSessions = mysqlTable("user_sessions", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  userId: int("user_id", { unsigned: true }).notNull().references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" }),
  tokenHash: varchar("token_hash", { length: 64 }).notNull(),
  expiresAt: datetime("expires_at").notNull(),
  lastSeenAt: datetime("last_seen_at").notNull(),
  userAgent: varchar("user_agent", { length: 500 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  revokedAt: datetime("revoked_at"),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, table => [
  uniqueIndex("user_sessions_token_hash_uq").on(table.tokenHash),
  index("user_sessions_user_idx").on(table.userId),
  index("user_sessions_expires_idx").on(table.expiresAt),
]);

export const passwordResetTokens = mysqlTable("password_reset_tokens", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  userId: int("user_id", { unsigned: true }).notNull().references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" }),
  tokenHash: varchar("token_hash", { length: 64 }).notNull(),
  expiresAt: datetime("expires_at").notNull(),
  usedAt: datetime("used_at"),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, table => [
  uniqueIndex("password_reset_tokens_token_hash_uq").on(table.tokenHash),
  index("password_reset_tokens_user_idx").on(table.userId),
  index("password_reset_tokens_expires_idx").on(table.expiresAt),
]);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
