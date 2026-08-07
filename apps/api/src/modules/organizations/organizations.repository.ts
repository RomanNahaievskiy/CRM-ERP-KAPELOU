import type { CreateOrganizationInput } from "@kapelou/contracts";
import { eq } from "drizzle-orm";
import type { DatabaseConnection } from "../../database/client.js";
import { organizationRoles, organizations, type Organization } from "./organizations.schema.js";

export interface OrganizationWithRoles extends Organization {
  roles: string[];
}

export interface OrganizationsRepository {
  create(input: CreateOrganizationInput): Promise<OrganizationWithRoles>;
  findById(id: number): Promise<OrganizationWithRoles | null>;
}

export class DrizzleOrganizationsRepository implements OrganizationsRepository {
  constructor(private readonly database: DatabaseConnection) {}

  async create(input: CreateOrganizationInput): Promise<OrganizationWithRoles> {
    const db = this.requireDatabase();
    return db.transaction(async tx => {
      const [result] = await tx.insert(organizations).values({
        legalName: input.legalName,
        displayName: input.displayName,
        registrationNumber: input.registrationNumber,
        vatNumber: input.vatNumber,
        countryCode: input.countryCode,
        defaultCurrency: input.defaultCurrency,
        defaultLanguage: input.defaultLanguage,
      });

      const organizationId = result.insertId;
      await tx.insert(organizationRoles).values(input.roles.map((roleType, index) => ({
        organizationId,
        roleType,
        isPrimary: index === 0,
      })));

      const [organization] = await tx.select().from(organizations).where(eq(organizations.id, organizationId)).limit(1);
      if (!organization) throw new Error("Created organization could not be loaded");
      return { ...organization, roles: [...input.roles] };
    });
  }

  async findById(id: number): Promise<OrganizationWithRoles | null> {
    const db = this.requireDatabase();
    const [organization] = await db.select().from(organizations).where(eq(organizations.id, id)).limit(1);
    if (!organization) return null;

    const roles = await db.select({ roleType: organizationRoles.roleType })
      .from(organizationRoles)
      .where(eq(organizationRoles.organizationId, id));
    return { ...organization, roles: roles.map(role => role.roleType) };
  }

  private requireDatabase() {
    if (!this.database.db) throw new Error("Database is not configured");
    return this.database.db;
  }
}
