export type PrimitiveValue = string | boolean;

export interface CatalogValue {
  id: string;
  label: string;
  isCustom?: boolean;
  quantity?: number;
  unit?: string;
  durationHours?: number;
}

export type CoverageType = "warranty" | "contract" | "paid" | "goodwill";

export interface EquipmentCoverageValue {
  equipmentId: string;
  equipmentLabel: string;
  calculatedCoverageType: CoverageType;
  coverageType: CoverageType;
  sourceContractId?: string;
  sourceLabel?: string;
  validUntil?: string;
  overrideReason?: string;
}

export type FormValue =
  | PrimitiveValue
  | string[]
  | CatalogValue[]
  | EquipmentCoverageValue[];
export type FormAnswers = Record<string, FormValue>;

export interface SelectOption {
  value: string;
  label: string;
  parentId?: string;
}

export type OptionsResolver =
  | SelectOption[]
  | ((answers: FormAnswers) => SelectOption[]);

export interface VisibilityRule {
  field: string;
  equals?: PrimitiveValue;
  notEmpty?: boolean;
}

export type FieldType =
  | "select"
  | "radio"
  | "checkbox"
  | "textarea"
  | "date"
  | "datetime"
  | "duration"
  | "catalog"
  | "coverage";

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  options?: OptionsResolver;
  visibleWhen?: VisibilityRule;
  hiddenWhen?: VisibilityRule;
  catalogKind?: "equipment" | "parts" | "operations" | "materials";
  allowCustomCatalogValue?: boolean;
  autoSelectSingle?: boolean;
}

export interface FormStep {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  fields: string[];
}
