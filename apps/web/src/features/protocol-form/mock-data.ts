import type { SelectOption } from "./form-types";
import type { ContractKind, ServiceTypeCode } from "@kapelou/shared";

export interface MockContract {
  id: string;
  customerId: string;
  contractNumber: string;
  contractKind: ContractKind;
  validFrom: string;
  validUntil: string | null;
  status: "active";
}

export interface MockContractSpecification {
  id: string;
  contractId: string;
  specificationNumber: string;
  signedAt: string;
}

export interface MockSupplyContractItem {
  id: string;
  specificationId: string;
  equipmentId: string;
  warrantyStartsAt: string;
  warrantyEndsAt: string;
}

export interface MockServiceCoverage {
  id: string;
  contractId: string;
  locationId: string | null;
  equipmentId: string | null;
  serviceType: ServiceTypeCode;
  validFrom: string;
  validUntil: string | null;
}

export const customers: SelectOption[] = [
  { value: "1", label: "ТОВ «Логістик Системс»" },
  { value: "2", label: "ПрАТ «Промтех»" },
  { value: "3", label: "ТОВ «Рітейл Груп»" },
];

export const locations: SelectOption[] = [
  { value: "11", parentId: "1", label: "Київ · вул. Промислова, 12" },
  { value: "12", parentId: "1", label: "Бровари · вул. Логістична, 4" },
  { value: "21", parentId: "2", label: "Черкаси · просп. Хіміків, 55" },
  { value: "31", parentId: "3", label: "Київ · вул. Березняківська, 31" },
];

export const authorizedPeople: SelectOption[] = [
  { value: "101", parentId: "11", label: "Олег Бондар · начальник зміни" },
  { value: "102", parentId: "11", label: "Ірина Коваль · інженерка" },
  { value: "103", parentId: "12", label: "Максим Ткаченко · керівник складу" },
  { value: "201", parentId: "21", label: "Анна Мельник · головна інженерка" },
];

export const serviceTypes: SelectOption[] = [
  { value: "planned_maintenance", label: "Технічне обслуговування" },
  { value: "repair", label: "Ремонт" },
  { value: "technical_support", label: "Технічна підтримка" },
];

export const contracts: MockContract[] = [
  {
    id: "501",
    customerId: "1",
    contractNumber: "24/01-С",
    contractKind: "service",
    validFrom: "2026-01-01",
    validUntil: "2026-12-31",
    status: "active",
  },
  {
    id: "502",
    customerId: "2",
    contractNumber: "18-ТО",
    contractKind: "service",
    validFrom: "2026-01-01",
    validUntil: "2026-09-30",
    status: "active",
  },
  {
    id: "503",
    customerId: "1",
    contractNumber: "11-П",
    contractKind: "equipment_supply",
    validFrom: "2025-01-15",
    validUntil: null,
    status: "active",
  },
];

export const contractSpecifications: MockContractSpecification[] = [
  {
    id: "801",
    contractId: "503",
    specificationNumber: "3",
    signedAt: "2025-01-15",
  },
];

export const supplyContractItems: MockSupplyContractItem[] = [
  {
    id: "851",
    specificationId: "801",
    equipmentId: "401",
    warrantyStartsAt: "2025-02-01",
    warrantyEndsAt: "2026-12-31",
  },
];

export const serviceContractCoverages: MockServiceCoverage[] = [
  {
    id: "901",
    contractId: "501",
    locationId: "11",
    equipmentId: null,
    serviceType: "planned_maintenance",
    validFrom: "2026-01-01",
    validUntil: "2026-12-31",
  },
  {
    id: "902",
    contractId: "501",
    locationId: null,
    equipmentId: "402",
    serviceType: "repair",
    validFrom: "2026-01-01",
    validUntil: "2026-12-31",
  },
  {
    id: "903",
    contractId: "502",
    locationId: "21",
    equipmentId: null,
    serviceType: "technical_support",
    validFrom: "2026-01-01",
    validUntil: "2026-09-30",
  },
];

export const employees: SelectOption[] = [
  { value: "301", label: "Роман Нагаєвський" },
  { value: "302", label: "Андрій Коваль" },
  { value: "303", label: "Олександр Бондар" },
  { value: "304", label: "Ігор Мельник" },
];

export const equipment: SelectOption[] = [
  { value: "401", parentId: "11", label: "Конвеєр KPL-120 · SN 00412" },
  { value: "402", parentId: "11", label: "Шафа керування AC-08 · SN 88731" },
  { value: "403", parentId: "12", label: "Сортувальник SORT-X · SN 10114" },
  { value: "404", parentId: "21", label: "VCS Controller · SN 70008" },
];

export const materials: SelectOption[] = [
  { value: "601", label: "Підшипник 6204-2RS" },
  { value: "602", label: "Ремінь приводний XPZ 987" },
  { value: "603", label: "Датчик індуктивний M18" },
  { value: "604", label: "Кабель керування 4×1.5" },
];

export const operations: SelectOption[] = [
  { value: "701", label: "Діагностика обладнання" },
  { value: "702", label: "Регулювання механізму" },
  { value: "703", label: "Заміна вузла" },
  { value: "704", label: "Оновлення програмного забезпечення" },
];
