import { useEffect, useMemo } from "react";
import type {
  CatalogValue,
  CoverageType,
  EquipmentCoverageValue,
  FormAnswers,
  FormField,
  FormValue,
  SelectOption,
} from "./form-types";
import { SearchableSelect } from "./SearchableSelect";

interface FieldRendererProps {
  field: FormField;
  answers: FormAnswers;
  error?: string;
  onChange: (fieldId: string, value: FormValue) => void;
}

export function isFieldVisible(field: FormField, answers: FormAnswers) {
  const hiddenRule = field.hiddenWhen;
  if (hiddenRule) {
    const hiddenValue = answers[hiddenRule.field];
    if (
      (hiddenRule.notEmpty
        && (Array.isArray(hiddenValue)
          ? hiddenValue.length > 0
          : Boolean(hiddenValue)))
      || hiddenValue === hiddenRule.equals
    ) {
      return false;
    }
  }

  const rule = field.visibleWhen;
  if (!rule) return true;
  const value = answers[rule.field];

  if (rule.notEmpty) {
    return Array.isArray(value) ? value.length > 0 : Boolean(value);
  }
  return value === rule.equals;
}

export function resolveOptions(
  field: FormField,
  answers: FormAnswers,
): SelectOption[] {
  if (!field.options) return [];
  return typeof field.options === "function"
    ? field.options(answers)
    : field.options;
}

export function FieldRenderer({
  field,
  answers,
  error,
  onChange,
}: FieldRendererProps) {
  const options = useMemo(
    () => resolveOptions(field, answers),
    [field, answers],
  );
  const value = answers[field.id];
  const visible = isFieldVisible(field, answers);

  useEffect(() => {
    if (
      !visible ||
      field.type !== "select" ||
      !field.autoSelectSingle ||
      value
    ) {
      return;
    }

    const realOptions = options.filter(({ value: optionValue }) =>
      optionValue !== "custom",
    );
    if (realOptions.length === 1) {
      onChange(field.id, realOptions[0].value);
    }
  }, [
    field.autoSelectSingle,
    field.id,
    field.type,
    onChange,
    options,
    value,
    visible,
  ]);

  if (!visible) return null;

  return (
    <div className={`formField formField--${field.type}`}>
      <div className="fieldHeading">
        <label htmlFor={field.id}>
          {field.label}
          {field.required && <span className="requiredMark"> *</span>}
        </label>
        {field.help && <p>{field.help}</p>}
      </div>

      {field.type === "select" && (
        <SearchableSelect
          id={field.id}
          value={typeof value === "string" ? value : ""}
          options={options}
          placeholder={field.placeholder}
          invalid={Boolean(error)}
          onChange={(nextValue) => onChange(field.id, nextValue)}
        />
      )}

      {field.type === "textarea" && (
        <textarea
          id={field.id}
          value={typeof value === "string" ? value : ""}
          placeholder={field.placeholder}
          rows={4}
          onChange={(event) => onChange(field.id, event.target.value)}
          aria-invalid={Boolean(error)}
        />
      )}

      {(field.type === "date" || field.type === "datetime") && (
        <input
          id={field.id}
          type={field.type === "date" ? "date" : "datetime-local"}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(field.id, event.target.value)}
          aria-invalid={Boolean(error)}
        />
      )}

      {field.type === "radio" && (
        <div className="choiceGrid">
          {options.map((option) => (
            <label className="choiceCard" key={option.value}>
              <input
                type="radio"
                name={field.id}
                value={option.value}
                checked={value === option.value}
                onChange={(event) => onChange(field.id, event.target.value)}
              />
              <span className="choiceIndicator" />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      )}

      {field.type === "checkbox" && (
        <div className="checkList">
          {options.map((option) => {
            const selectedValues = Array.isArray(value)
              ? value.filter((item): item is string => typeof item === "string")
              : [];
            const checked = selectedValues.includes(option.value);
            return (
              <label className="checkRow" key={option.value}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onChange(
                      field.id,
                      checked
                        ? selectedValues.filter((item) => item !== option.value)
                        : [...selectedValues, option.value],
                    )
                  }
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      )}

      {field.type === "duration" && (
        <DurationControl
          id={field.id}
          value={typeof value === "string" ? value : ""}
          onChange={(nextValue) => onChange(field.id, nextValue)}
        />
      )}

      {field.type === "catalog" && (
        <CatalogControl
          kind={field.catalogKind || "materials"}
          allowCustomValue={field.allowCustomCatalogValue}
          options={options}
          value={
            Array.isArray(value)
              ? value.filter(
                  (item): item is CatalogValue =>
                    typeof item === "object" && item !== null,
                )
              : []
          }
          onChange={(nextValue) => onChange(field.id, nextValue)}
        />
      )}

      {field.type === "coverage" && (
        <CoverageControl
          value={
            Array.isArray(value)
              ? value.filter(
                  (item): item is EquipmentCoverageValue =>
                    typeof item === "object"
                    && item !== null
                    && "calculatedCoverageType" in item,
                )
              : []
          }
          onChange={(nextValue) => onChange(field.id, nextValue)}
        />
      )}

      {error && <p className="fieldError">{error}</p>}
    </div>
  );
}

const coverageLabels: Record<CoverageType, string> = {
  warranty: "Гарантія",
  contract: "За сервісним договором",
  paid: "Платні роботи",
  goodwill: "Goodwill",
};

function CoverageControl({
  value,
  onChange,
}: {
  value: EquipmentCoverageValue[];
  onChange: (value: EquipmentCoverageValue[]) => void;
}) {
  if (value.length === 0) {
    return (
      <div className="coverageEmpty">
        Обладнання не вибрано. Поверніться до кроку 2 та додайте обладнання.
      </div>
    );
  }

  const updateItem = (
    index: number,
    patch: Partial<EquipmentCoverageValue>,
  ) => {
    onChange(value.map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item,
    ));
  };

  return (
    <div className="coverageList">
      {value.map((item, index) => {
        const isOverridden =
          item.coverageType !== item.calculatedCoverageType;

        return (
          <article className="coverageCard" key={item.equipmentId}>
            <div className="coverageCardHeader">
              <div>
                <span>Обладнання {String(index + 1).padStart(2, "0")}</span>
                <strong>{item.equipmentLabel}</strong>
              </div>
              <span className={`coverageBadge coverageBadge--${item.calculatedCoverageType}`}>
                {coverageLabels[item.calculatedCoverageType]}
              </span>
            </div>

            {item.sourceLabel ? (
              <div className="coverageSource">
                <strong>{item.sourceLabel}</strong>
                {item.validUntil && <span>Діє до {formatDate(item.validUntil)}</span>}
              </div>
            ) : (
              <p className="coverageSource coverageSource--missing">
                Чинного гарантійного або сервісного покриття не знайдено.
              </p>
            )}

            <label className="coverageOverride">
              <span>Змінити підставу вручну</span>
              <select
                value={item.coverageType}
                onChange={(event) =>
                  updateItem(index, {
                    coverageType: event.target.value as CoverageType,
                    overrideReason: "",
                  })
                }
              >
                {Object.entries(coverageLabels).map(([coverageType, label]) => (
                  <option value={coverageType} key={coverageType}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            {isOverridden && (
              <label className="coverageReason">
                <span>Причина зміни *</span>
                <textarea
                  rows={2}
                  value={item.overrideReason || ""}
                  placeholder="Поясніть, чому автоматична підстава не застосовується"
                  onChange={(event) =>
                    updateItem(index, { overrideReason: event.target.value })
                  }
                />
              </label>
            )}
          </article>
        );
      })}
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("uk-UA").format(
    new Date(`${value}T00:00:00`),
  );
}

function DurationControl({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const minutes = Number(value || 0);
  const hoursPart = Math.floor(minutes / 60);
  const minutesPart = minutes % 60;
  const update = (delta: number) =>
    onChange(String(Math.max(0, minutes + delta)));
  const updateParts = (hours: number, minutePart: number) =>
    onChange(String(hours * 60 + minutePart));

  return (
    <div className="durationControl">
      <button type="button" onClick={() => update(-30)} aria-label="Зменшити на 30 хвилин">
        −30
      </button>
      <div className="durationPickers">
        <label>
          <span>Години</span>
          <select
            id={id}
            value={hoursPart}
            onChange={(event) =>
              updateParts(Number(event.target.value), minutesPart)
            }
          >
            {Array.from({ length: 25 }, (_, hour) => (
              <option value={hour} key={hour}>
                {hour}
              </option>
            ))}
          </select>
        </label>
        <span className="durationSeparator">:</span>
        <label>
          <span>Хвилини</span>
          <select
            value={minutesPart}
            onChange={(event) =>
              updateParts(hoursPart, Number(event.target.value))
            }
          >
            {[0, 15, 30, 45].map((minutePart) => (
              <option value={minutePart} key={minutePart}>
                {String(minutePart).padStart(2, "0")}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button type="button" onClick={() => update(30)} aria-label="Збільшити на 30 хвилин">
        +30
      </button>
    </div>
  );
}

function CatalogControl({
  kind,
  allowCustomValue,
  options,
  value,
  onChange,
}: {
  kind: NonNullable<FormField["catalogKind"]>;
  allowCustomValue?: boolean;
  options: SelectOption[];
  value: CatalogValue[];
  onChange: (value: CatalogValue[]) => void;
}) {
  const usesDuration = kind === "operations";
  const usesQuantity = kind !== "equipment";
  const availableOptions = options.filter(
    (option) => !value.some((item) => item.id === option.value),
  );

  const addItem = (selectedId: string) => {
    const selectedOption = options.find(({ value }) => value === selectedId);
    if (!selectedOption) return;
    onChange([
      ...value,
      {
        id: selectedOption.value,
        label: selectedOption.label,
        ...(usesQuantity ? { quantity: 1, unit: "шт." } : {}),
        ...(usesDuration ? { durationHours: 1 } : {}),
      },
    ]);
  };

  const addCustomItem = (label: string) => {
    const normalizedLabel = label.trim();
    if (!normalizedLabel) return;

    onChange([
      ...value,
      {
        id: `custom-${crypto.randomUUID()}`,
        label: normalizedLabel,
        isCustom: true,
        ...(usesQuantity ? { quantity: 1, unit: "шт." } : {}),
        ...(usesDuration ? { durationHours: 1 } : {}),
      },
    ]);
  };

  const updateItem = (index: number, patch: Partial<CatalogValue>) => {
    onChange(value.map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item,
    ));
  };

  return (
    <div className="catalogControl">
      {value.length > 0 && (
        <div className="catalogItems">
          {value.map((item, index) => (
            <div className="catalogItem" key={item.id}>
              <div className="catalogItemName">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.label}</strong>
              </div>
              {usesQuantity && (
                <label>
                  <span>Кількість</span>
                  <input
                    type="number"
                    min="0.001"
                    step="0.001"
                    value={item.quantity}
                    onChange={(event) =>
                      updateItem(index, { quantity: Number(event.target.value) })
                    }
                  />
                </label>
              )}
              {usesDuration && (
                <label>
                  <span>Години</span>
                  <input
                    type="number"
                    min="0.25"
                    step="0.25"
                    value={item.durationHours}
                    onChange={(event) =>
                      updateItem(index, {
                        durationHours: Number(event.target.value),
                      })
                    }
                  />
                </label>
              )}
              <button
                className="removeItem"
                type="button"
                onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
                aria-label={`Видалити ${item.label}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="catalogAdd">
        <SearchableSelect
          key={value.map(({ id }) => id).join(",")}
          value=""
          options={availableOptions}
          placeholder="Додати наступний рядок — введіть назву або код"
          onChange={addItem}
          onCreateOption={allowCustomValue ? addCustomItem : undefined}
          createOptionLabel="Додати власний варіант"
        />
      </div>
    </div>
  );
}
