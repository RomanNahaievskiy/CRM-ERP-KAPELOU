import type {
  CatalogValue,
  EquipmentCoverageValue,
  FormAnswers,
} from "./form-types";
import {
  contracts,
  contractSpecifications,
  equipment as equipmentOptions,
  serviceContractCoverages,
  supplyContractItems,
} from "./mock-data";

export function resolveEquipmentCoverages(
  answers: FormAnswers,
): EquipmentCoverageValue[] {
  const equipment = Array.isArray(answers.equipment)
    ? answers.equipment.filter(
        (item): item is CatalogValue =>
          typeof item === "object" && item !== null && "id" in item,
      )
    : [];
  const serviceType = String(answers.serviceTypeId || "");
  const customerId = String(answers.customerId || "");
  const coverageDate = String(answers.requestedAt || "")
    || new Date().toISOString().slice(0, 10);

  return equipment.map((item) => {
    const suppliedItem = supplyContractItems.find(
      ({ equipmentId, warrantyStartsAt, warrantyEndsAt }) =>
        equipmentId === item.id
        && warrantyStartsAt <= coverageDate
        && warrantyEndsAt >= coverageDate,
    );
    const specification = suppliedItem
      ? contractSpecifications.find(({ id }) =>
          id === suppliedItem.specificationId)
      : undefined;
    const supplyContract = specification
      ? contracts.find(
          ({ id, customerId: ownerId, contractKind }) =>
            id === specification.contractId
            && ownerId === customerId
            && contractKind === "equipment_supply",
        )
      : undefined;

    if (suppliedItem && specification && supplyContract) {
      return {
        equipmentId: item.id,
        equipmentLabel: item.label,
        calculatedCoverageType: "warranty",
        coverageType: "warranty",
        sourceContractId: supplyContract.id,
        sourceLabel:
          `Договір постачання № ${supplyContract.contractNumber}`
          + ` · специфікація № ${specification.specificationNumber}`,
        validUntil: suppliedItem.warrantyEndsAt,
      };
    }

    const locationId = equipmentOptions.find(
      ({ value }) => value === item.id,
    )?.parentId;
    const serviceCoverage = serviceContractCoverages
      .filter((coverage) => {
        const contract = contracts.find(
          ({ id, customerId: ownerId, contractKind }) =>
            id === coverage.contractId
            && ownerId === customerId
            && contractKind === "service",
        );
        const coversEquipment =
          coverage.equipmentId === item.id
          || (!coverage.equipmentId && coverage.locationId === locationId)
          || (!coverage.equipmentId && !coverage.locationId);
        const isActive =
          coverage.validFrom <= coverageDate
          && (!coverage.validUntil || coverage.validUntil >= coverageDate);
        return contract
          && coversEquipment
          && isActive
          && coverage.serviceType === serviceType;
      })
      .sort((left, right) =>
        Number(Boolean(right.equipmentId)) - Number(Boolean(left.equipmentId)))
      [0];
    const serviceContract = serviceCoverage
      ? contracts.find(({ id }) => id === serviceCoverage.contractId)
      : undefined;

    if (serviceCoverage && serviceContract) {
      return {
        equipmentId: item.id,
        equipmentLabel: item.label,
        calculatedCoverageType: "contract",
        coverageType: "contract",
        sourceContractId: serviceContract.id,
        sourceLabel: `Сервісний договір № ${serviceContract.contractNumber}`,
        validUntil: serviceCoverage.validUntil || undefined,
      };
    }

    return {
      equipmentId: item.id,
      equipmentLabel: item.label,
      calculatedCoverageType: "paid",
      coverageType: "paid",
    };
  });
}
