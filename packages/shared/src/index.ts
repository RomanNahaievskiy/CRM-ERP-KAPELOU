export interface DatabaseHealth {
  connected: boolean;
  name?: string;
  version?: string;
}

export interface HealthResponse {
  ok: boolean;
  service: string;
  database: DatabaseHealth;
  responseTimeMs: number;
  timestamp: string;
}

export type EntityId = number;

export type ContractStatus =
  | "draft"
  | "active"
  | "suspended"
  | "expired"
  | "terminated";

export type ContractKind =
  | "equipment_supply"
  | "service";

export type ServiceTypeCode =
  | "planned_maintenance"
  | "repair"
  | "technical_support";

export type RequestStatus =
  | "new"
  | "assigned"
  | "in_progress"
  | "completed"
  | "cancelled";

export type ProtocolStatus = "draft" | "finalized" | "cancelled";

export type CoverageType =
  | "contract"
  | "warranty"
  | "paid"
  | "goodwill"
  | "internal";

export type WorkMode = "onsite" | "remote";

export type CompletionStatus =
  | "completed"
  | "not_completed"
  | "partially_completed";

export type EquipmentState =
  | "operational"
  | "partially_operational"
  | "faulty"
  | "needs_diagnostics"
  | "needs_repair"
  | "needs_replacement"
  | "beyond_repair";

export type TransportType = "company_car" | "public_transport" | "other";

export type ExecutorRole = "lead" | "engineer" | "assistant" | "approver";

export interface Customer {
  id: EntityId;
  shortName: string;
  legalName: string | null;
  officialName: string | null;
  email: string | null;
  phone: string | null;
  isActive: boolean;
}

export interface CustomerLocation {
  id: EntityId;
  customerId: EntityId;
  name: string | null;
  address: string;
  distanceKm: number | null;
  defaultTravelTimeMinutes: number | null;
  isActive: boolean;
}

export interface AuthorizedPerson {
  id: EntityId;
  customerId: EntityId;
  fullName: string;
  position: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
}

export interface Employee {
  id: EntityId;
  fullName: string;
  position: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
}

export interface Contract {
  id: EntityId;
  customerId: EntityId;
  contractNumber: string;
  title: string | null;
  contractKind: ContractKind;
  signedAt: string | null;
  validFrom: string;
  validUntil: string | null;
  status: ContractStatus;
  autoRenewal: boolean;
  currency: string;
  contractAmount: number | null;
  documentUrl: string | null;
  notes: string | null;
  isActive: boolean;
}

export interface ContractSpecification {
  id: EntityId;
  contractId: EntityId;
  specificationNumber: string;
  title: string | null;
  signedAt: string | null;
  validFrom: string | null;
  validUntil: string | null;
  documentUrl: string | null;
  notes: string | null;
}

export interface SupplyContractItem {
  id: EntityId;
  specificationId: EntityId;
  equipmentId: EntityId | null;
  itemName: string;
  model: string | null;
  serialNumber: string | null;
  quantity: number;
  suppliedAt: string | null;
  warrantyStartsAt: string | null;
  warrantyEndsAt: string | null;
  notes: string | null;
}

export interface ServiceContractCoverage {
  id: EntityId;
  contractId: EntityId;
  locationId: EntityId | null;
  equipmentId: EntityId | null;
  serviceTypeId: EntityId;
  validFrom: string;
  validUntil: string | null;
  notes: string | null;
}

export interface ServiceRequest {
  id: EntityId;
  customerId: EntityId;
  locationId: EntityId;
  authorizedPersonId: EntityId | null;
  serviceTypeId: EntityId;
  requestedAt: string;
  failureDescription: string | null;
  status: RequestStatus;
}

export interface ProtocolEquipmentCoverage {
  protocolId: EntityId;
  equipmentId: EntityId;
  calculatedCoverageType: CoverageType | null;
  coverageType: CoverageType | null;
  sourceContractId: EntityId | null;
  supplyContractItemId: EntityId | null;
  serviceCoverageId: EntityId | null;
  coverageOverrideReason: string | null;
}

export interface ServiceProtocol {
  id: EntityId;
  requestId: EntityId;
  contractId: EntityId | null;
  serviceTypeId: EntityId;
  protocolNumber: string | null;
  protocolDate: string | null;
  coverageType: CoverageType;
  workMode: WorkMode;
  isBusinessTrip: boolean;
  workStartedAt: string | null;
  workFinishedAt: string | null;
  completionStatus: CompletionStatus | null;
  equipmentState: EquipmentState | null;
  status: ProtocolStatus;
}
