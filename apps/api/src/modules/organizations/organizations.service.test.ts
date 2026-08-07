import type { CreateOrganizationInput } from "@kapelou/contracts";
import { describe, expect, it, vi } from "vitest";
import type { OrganizationWithRoles, OrganizationsRepository } from "./organizations.repository.js";
import { OrganizationNotFoundError, OrganizationsService } from "./organizations.service.js";

const example: OrganizationWithRoles = {
  id: 1,
  legalName: "ТОВ «Тестовий клієнт»",
  displayName: "Тестовий клієнт",
  registrationNumber: "12345678",
  vatNumber: null,
  countryCode: "UA",
  defaultCurrency: "UAH",
  defaultLanguage: "uk",
  status: "active",
  createdAt: new Date("2026-08-07T10:00:00Z"),
  updatedAt: new Date("2026-08-07T10:00:00Z"),
  roles: ["customer"],
};

function repositoryMock(): OrganizationsRepository {
  return { create: vi.fn(async () => example), findById: vi.fn(async () => example) };
}

describe("OrganizationsService", () => {
  it("normalizes organization codes before creation", async () => {
    const repository = repositoryMock();
    const service = new OrganizationsService(repository);
    await service.create({
      legalName: example.legalName,
      displayName: example.displayName,
      countryCode: "ua",
      defaultCurrency: "uah",
      roles: ["customer"],
    });

    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ countryCode: "UA", defaultCurrency: "UAH" } satisfies Partial<CreateOrganizationInput>));
  });

  it("rejects creation without a business role", async () => {
    const service = new OrganizationsService(repositoryMock());
    expect(() => service.create({ legalName: "Test LLC", displayName: "Test", countryCode: "UA", roles: [] })).toThrow();
  });

  it("reports a missing organization", async () => {
    const repository = repositoryMock();
    repository.findById = vi.fn(async () => null);
    await expect(new OrganizationsService(repository).getById(404)).rejects.toBeInstanceOf(OrganizationNotFoundError);
  });
});
