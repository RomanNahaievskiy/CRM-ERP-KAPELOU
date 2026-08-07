import { createOrganizationSchema, type CreateOrganizationInput } from "@kapelou/contracts";
import type { OrganizationWithRoles, OrganizationsRepository } from "./organizations.repository.js";

export class OrganizationNotFoundError extends Error {
  readonly code = "ORGANIZATION_NOT_FOUND";
  readonly statusCode = 404;

  constructor(id: number) {
    super(`Organization ${id} was not found`);
  }
}

export class OrganizationsService {
  constructor(private readonly repository: OrganizationsRepository) {}

  create(input: unknown): Promise<OrganizationWithRoles> {
    const validated: CreateOrganizationInput = createOrganizationSchema.parse(input);
    return this.repository.create(validated);
  }

  async getById(id: number): Promise<OrganizationWithRoles> {
    const organization = await this.repository.findById(id);
    if (!organization) throw new OrganizationNotFoundError(id);
    return organization;
  }
}
