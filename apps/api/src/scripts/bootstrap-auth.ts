import { z } from "zod";
import { eq } from "drizzle-orm";
import { readConfig } from "../config/env.js";
import { createDatabase } from "../database/client.js";
import { hashPassword } from "../modules/auth/password.js";
import { permissions, rolePermissions, roles, userRoles, users } from "../modules/auth/auth.schema.js";
import { organizations } from "../modules/organizations/organizations.schema.js";

const bootstrapSchema = z.object({
  email: z.email().transform(value => value.trim().toLowerCase()),
  password: z.string().min(12).max(128),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  organizationId: z.coerce.number().int().positive().optional(),
});

const input = bootstrapSchema.parse({
  email: process.env.BOOTSTRAP_ADMIN_EMAIL,
  password: process.env.BOOTSTRAP_ADMIN_PASSWORD,
  firstName: process.env.BOOTSTRAP_ADMIN_FIRST_NAME,
  lastName: process.env.BOOTSTRAP_ADMIN_LAST_NAME,
  organizationId: process.env.BOOTSTRAP_ORGANIZATION_ID || undefined,
});

const database = createDatabase(readConfig());
if (!database.db) throw new Error("DATABASE_URL is not configured");

const initialPermissions = [
  ["organizations.read", "View organizations"],
  ["organizations.create", "Create organizations"],
  ["organizations.update", "Update organizations"],
  ["users.read", "View users"],
  ["users.create", "Create users"],
  ["users.update", "Update users"],
  ["roles.read", "View roles and permissions"],
  ["roles.assign", "Assign roles to users"],
] as const;

try {
  await database.db.transaction(async tx => {
    if (input.organizationId) {
      const [organization] = await tx.select({ id: organizations.id })
        .from(organizations)
        .where(eq(organizations.id, input.organizationId))
        .limit(1);
      if (!organization) {
        throw new Error(`Organization ${input.organizationId} does not exist. Create it first or leave BOOTSTRAP_ORGANIZATION_ID empty.`);
      }
    }

    const [existingUser] = await tx.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
    if (existingUser) throw new Error("A user with this email already exists");

    for (const [code, name] of initialPermissions) {
      await tx.insert(permissions).values({ code, name }).onDuplicateKeyUpdate({ set: { name } });
    }

    await tx.insert(roles).values({ code: "platform_admin", name: "Platform administrator", scope: "platform", isSystem: true })
      .onDuplicateKeyUpdate({ set: { name: "Platform administrator", scope: "platform", isSystem: true } });

    const [role] = await tx.select({ id: roles.id }).from(roles).where(eq(roles.code, "platform_admin")).limit(1);
    const permissionRows = await tx.select({ id: permissions.id }).from(permissions);
    if (!role) throw new Error("Platform administrator role could not be loaded");

    for (const permission of permissionRows) {
      await tx.insert(rolePermissions).values({ roleId: role.id, permissionId: permission.id })
        .onDuplicateKeyUpdate({ set: { roleId: role.id } });
    }

    const [result] = await tx.insert(users).values({
      organizationId: input.organizationId,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      firstName: input.firstName,
      lastName: input.lastName,
      locale: "uk",
    });
    await tx.insert(userRoles).values({ userId: result.insertId, roleId: role.id });
  });

  console.log("Initial administrator created successfully. Remove BOOTSTRAP_ADMIN_PASSWORD from .env now.");
} catch (error) {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Authentication bootstrap failed: ${message}`);
  process.exitCode = 1;
} finally {
  await database.pool?.end();
}
