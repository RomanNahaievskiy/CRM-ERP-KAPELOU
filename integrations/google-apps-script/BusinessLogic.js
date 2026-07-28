/**
 * Єдине джерело бізнес-налаштувань форми.
 * Код.js працює з таблицями, Index.html лише відображає цю конфігурацію.
 */
const FORM_FIELDS = [
  {
    id: "customerName",
    label: "Назва замовника",
    type: "select",
    required: true,
    source: "customers",
  },
  {
    id: "address",
    label: "Адреса",
    type: "dependentSelect",
    required: true,
    dependsOn: "customerName",
    source: "addressesByCustomer",
    placeholder: "Оберіть адресу",
    parentPlaceholder: "Спочатку оберіть замовника",
    help: "Спочатку оберіть замовника, потім локацію.",
  },
  {
    id: "workMode",
    label: "Відрядження",
    type: "radio",
    required: true,
    options: ["Так", "Ні"],
  },
  {
    id: "customerRepresentativeFullName",
    label: "Уповноважена особа представника Замовника",
    type: "dependentSelect",
    required: true,
    dependsOn: "address",
    parentKeyFields: ["customerName", "address"],
    source: "representativesByAddress",
    allowCustom: true,
    customOptionLabel: "Ввести ім'я особи вручну",
    customPlaceholder: "Введіть ПІБ уповноваженої особи",
    placeholder: "Оберіть уповноважену особу",
    parentPlaceholder: "Спочатку оберіть локацію",
    help: "Список формується з уповноважених осіб, прив’язаних до вибраної локації.",
  },
  {
    id: "protocolSignatory",
    label: "Сервісний інженер, уповноважений підписати протокол",
    type: "select",
    required: true,
    source: "performers",
    help: "Обраний інженер автоматично буде доданий до переліку виконавців.",
  },
  // {
  //   id: "basisDocumentType",
  //   label: "Документ-підстава",
  //   type: "select",
  //   required: false,
  //   options: ["Звернення", "Заявка", "Договір", "Замовлення", "Інше"],
  // },
  // {
  //   id: "basisDocumentNumber",
  //   label: "Номер документа-підстави",
  //   type: "text",
  //   required: false,
  // },
  // {
  //   id: "basisDocumentDate",
  //   label: "Дата документа-підстави",
  //   type: "date",
  //   required: false,
  // },
  {
    id: "failureDescription",
    label: "Опис несправностей (дефектів)",
    type: "textarea",
    required: false,
    help: "Залиште поле порожнім, якщо несправностей не виявлено.",
  },
  {
    id: "failureCause",
    label: "Причини виникнення несправностей (дефектів)",
    type: "textarea",
    required: false,
    visibleWhen: {
      field: "failureDescription",
      operator: "notEmpty",
    },
  },
  {
    id: "faultyParts",
    label: "Перелік несправних деталей (вузлів, складальних одиниць)",
    type: "equipmentSearch",
    required: false,
    source: "materials",
    minQuantity: 1,
    units: ["шт.", "м", "кг", "л", "комплект"],
    defaultUnit: "шт.",
    addButtonLabel: "+ Додати несправну деталь або вузол",
    help: "Знайдіть деталь або вузол за назвою чи артикулом, потім вкажіть кількість та одиницю обліку.",
    visibleWhen: {
      field: "failureDescription",
      operator: "notEmpty",
    },
  },
  { id: "requestDate", label: "Дата звернення", type: "date", required: true },
  {
    id: "workStartedAt",
    label: "Початок проведення робіт",
    type: "date",
    required: false,
  },
  {
    id: "workFinishedAt",
    label: "Закінчення виконання робіт",
    type: "date",
    required: false,
    prefillFrom: "workStartedAt",
  },
  {
    id: "resolutionActions",
    label: "Надані послуги та виконані роботи",
    type: "operationSearch",
    required: false,
    source: "operations",
    allowCustom: true,
    allowHoursOverride: true,
    minDurationHours: 0.25,
    stepDurationHours: 0.25,
    help: "Оберіть операцію з довідника або введіть власну та зазначте загальну тривалість операції в годинах.",
  },
  {
    id: "usedMaterials",
    label: "Використані матеріали та запасні частини",
    type: "equipmentSearch",
    required: false,
    source: "materials",
    minQuantity: 1,
    units: ["шт.", "м", "комплект"],
    defaultUnit: "шт.",
    addButtonLabel: "+ Додати матеріал або запчастину",
    help: "Знайдіть матеріал або запчастину за назвою чи артикулом, потім вкажіть кількість та одиницю обліку.",
  },
  {
    id: "serviceCompletionStatus",
    label: "Обсяг виконання робіт",
    type: "radio",
    required: true,
    options: ["Виконано повністю", "Виконано частково", "Не виконано"],
  },
  {
    id: "equipmentFinalStatus",
    label: "Стан обладнання після огляду/робіт",
    type: "select",
    required: true,
    options: [
      "Справне",
      "Частково справне",
      "Несправне",
      "Потребує додаткової діагностики",
      "Не підлягає ремонту",
    ],
  },
  {
    id: "customerClaims",
    label: "Претензії та зауваження Замовника",
    type: "textarea",
    required: false,
    help: "Залиште поле порожнім, якщо Замовник не має претензій або зауважень.",
  },
  {
    id: "performer",
    label: "Виконавець",
    type: "checkbox",
    required: true,
    source: "performers",
  },
  {
    id: "travelTime",
    label: "Час у дорозі",
    type: "durationStepper",
    minMinutes: 30,
    stepMinutes: 30,
    defaultMinutes: 30,
    dropdownMaxMinutes: 4320,
    help: "Натисніть на значення та оберіть готову тривалість або скористайтеся кнопками −/+. Наприклад, для однієї доби та двох годин оберіть «1 доб. 2 год».",
    visibleWhen: {
      field: "workMode",
      operator: "equals",
      value: "Так",
    },
  },
  {
    id: "requestType",
    label: "Тип звернення",
    type: "checkbox",
    required: true,
    source: "requestTypes",
  },
  {
    id: "equipment",
    label: "Обладнання, що оглядається",
    type: "equipmentSearch",
    required: false,
    source: "equipments",
    showQuantity: false,
    showUnit: false,
    help: "Натисніть «+ Додати обладнання» та знайдіть позицію за назвою або артикулом.",
  },
  // {
  //   id: "equipmentModificationDetails",
  //   label: "Модифікація та варіант виконання обладнання",
  //   type: "textarea",
  //   required: false,
  //   help: "Якщо обладнання декілька, вкажіть дані окремим рядком для кожної позиції.",
  // },
  // {
  //   id: "equipmentSerialNumbers",
  //   label: "Серійні номери обладнання",
  //   type: "textarea",
  //   required: false,
  //   help: "Якщо обладнання декілька, вкажіть серійний номер окремим рядком для кожної позиції.",
  // },
];

const FORM_STEPS = [
  {
    id: "request",
    title: "Дані звернення",
    description: "Основна інформація про замовника, адресу та суть звернення.",
    fields: [
      "customerName",
      "address",
      "customerRepresentativeFullName",
      "protocolSignatory",
      "requestType",
      "requestDate",
    ],
  },
  {
    id: "equipment",
    title: "Обладнання, що оглядається",
    description:
      "Найменування, кількість, модифікація та серійні номери обладнання Замовника.",
    fields: [
      "equipment",
      // "equipmentModificationDetails",
      // "equipmentSerialNumbers",
    ],
  },
  {
    id: "inspection",
    title: "Результати технічного огляду",
    description: "Виявлені несправності, їх причини та несправні деталі.",
    fields: ["failureDescription", "failureCause", "faultyParts"],
  },
  {
    id: "work",
    title: "Виконання робіт",
    description: "Дати виконання, опис виконаних дій та виконавці.",
    fields: [
      "workMode",
      "workStartedAt",
      "workFinishedAt",
      "resolutionActions",
      "usedMaterials",
      "performer",
      "travelTime",
      "serviceCompletionStatus",
      "equipmentFinalStatus",
      "customerClaims",
    ],
  },
];

// Правила передаються у браузер, тому UI і сервер використовують однакові умови.
const BUSINESS_RULES = {
  dateOrder: [
    {
      earlierField: "requestDate",
      laterField: "workStartedAt",
      message: "Початок проведення робіт не може бути раніше дати звернення.",
    },
    {
      earlierField: "workStartedAt",
      laterField: "workFinishedAt",
      message:
        "Закінчення виконання робіт не може бути раніше початку проведення робіт.",
    },
  ],
};

/**
 * Майбутнє розгалуження задається без змін у HTML:
 * {
 *   id: "failureCause", label: "Причина несправності", type: "textarea",
 *   visibleWhen: { field: "failureDescription", operator: "notEmpty" }
 * }
 * Підтримуються: equals (типово), notEquals, includes, notIncludes, empty, notEmpty.
 */
function isFieldVisible_(field, answers) {
  const condition = field.visibleWhen;
  if (!condition) return true;

  const actual = answers[condition.field];
  const isEmpty = Array.isArray(actual)
    ? actual.length === 0
    : actual === undefined || actual === null || String(actual).trim() === "";
  const values = Array.isArray(actual) ? actual : [actual];
  const contains = values.indexOf(condition.value) !== -1;

  switch (condition.operator || "equals") {
    case "empty":
      return isEmpty;
    case "notEmpty":
      return !isEmpty;
    case "notEquals":
    case "notIncludes":
      return !contains;
    case "includes":
    case "equals":
      return contains;
    default:
      throw new Error(`Невідомий оператор visibleWhen: ${condition.operator}`);
  }
}

function getBusinessValidationState_(answers, directory) {
  const normalizedAnswers = answers || {};

  for (let i = 0; i < FORM_FIELDS.length; i += 1) {
    const field = FORM_FIELDS[i];
    if (!isFieldVisible_(field, normalizedAnswers)) continue;

    const value = normalizedAnswers[field.id];
    const isEmpty = Array.isArray(value) ? value.length === 0 : !value;
    if (field.required && isEmpty) {
      return {
        message: `Заповніть обов'язкове поле: ${field.label}`,
        fields: [field.id],
      };
    }
  }

  const customer = normalizedAnswers.customerName;
  const address = normalizedAnswers.address;
  const knownAddresses = directory.addressesByCustomer[customer] || [];
  if (
    customer &&
    address &&
    knownAddresses.length &&
    knownAddresses.indexOf(address) === -1
  ) {
    return {
      message: "Обрана адреса не належить вибраному замовнику.",
      fields: ["customerName", "address"],
    };
  }

  const representative = normalizedAnswers.customerRepresentativeFullName;
  const representativeField = FORM_FIELDS.find(
    (field) => field.id === "customerRepresentativeFullName",
  );
  const representativeKey = makeDirectoryRelationKey_([customer, address]);
  const knownRepresentatives =
    (directory.representativesByAddress || {})[representativeKey] || [];
  if (
    address &&
    representative &&
    knownRepresentatives.length &&
    !(representativeField && representativeField.allowCustom) &&
    knownRepresentatives.indexOf(representative) === -1
  ) {
    return {
      message: "Обрана уповноважена особа не належить вибраній локації.",
      fields: ["address", "customerRepresentativeFullName"],
    };
  }

  const protocolSignatory = normalizedAnswers.protocolSignatory;
  const knownPerformers = directory.performers || [];
  if (
    protocolSignatory &&
    knownPerformers.length &&
    knownPerformers.indexOf(protocolSignatory) === -1
  ) {
    return {
      message: "Обраного підписанта немає у довіднику виконавців.",
      fields: ["protocolSignatory"],
    };
  }
  if (
    protocolSignatory &&
    (!Array.isArray(normalizedAnswers.performer) ||
      normalizedAnswers.performer.indexOf(protocolSignatory) === -1)
  ) {
    return {
      message: "Підписант протоколу повинен бути у переліку виконавців.",
      fields: ["protocolSignatory", "performer"],
    };
  }

  const catalogFields = FORM_FIELDS.filter(
    (field) => field.type === "equipmentSearch",
  );
  for (let fieldIndex = 0; fieldIndex < catalogFields.length; fieldIndex += 1) {
    const catalogField = catalogFields[fieldIndex];
    const items = normalizedAnswers[catalogField.id];
    if (items && !Array.isArray(items)) {
      return {
        message: `Некоректний формат списку: ${catalogField.label}.`,
        fields: [catalogField.id],
      };
    }
    if (!Array.isArray(items)) continue;

    const knownItems = directory[catalogField.source] || [];
    const usedIds = {};
    const requiresQuantity = catalogField.showQuantity !== false;
    const requiresUnit = catalogField.showUnit !== false;
    const allowedUnits = catalogField.units || [];
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i] || {};
      const known = knownItems.find(
        (option) => option.id === item.id && option.name === item.name,
      );
      const quantity = Number(item.quantity);
      if (
        !known ||
        (requiresQuantity && (!Number.isInteger(quantity) || quantity < 1)) ||
        (requiresUnit && allowedUnits.indexOf(item.unit) === -1) ||
        usedIds[item.id]
      ) {
        return {
          message: `Перевірте поле «${catalogField.label}», кількість та одиницю обліку.`,
          fields: [catalogField.id],
        };
      }
      usedIds[item.id] = true;
    }
  }

  const operationFields = FORM_FIELDS.filter(
    (field) => field.type === "operationSearch",
  );
  for (
    let fieldIndex = 0;
    fieldIndex < operationFields.length;
    fieldIndex += 1
  ) {
    const operationField = operationFields[fieldIndex];
    const operations = normalizedAnswers[operationField.id];
    if (operations && !Array.isArray(operations)) {
      return {
        message: `Некоректний формат списку: ${operationField.label}.`,
        fields: [operationField.id],
      };
    }
    if (!Array.isArray(operations)) continue;

    const knownOperations = directory[operationField.source] || [];
    const usedKeys = {};
    for (let i = 0; i < operations.length; i += 1) {
      const operation = operations[i] || {};
      const durationHours = Number(operation.durationHours);
      const isDirectoryOperation = operation.source === "directory";
      const known = isDirectoryOperation
        ? knownOperations.find(
            (item) => item.id === operation.id && item.name === operation.name,
          )
        : null;
      const uniqueKey = isDirectoryOperation
        ? `id:${operation.id}`
        : `name:${String(operation.name || "")
            .trim()
            .toLowerCase()}`;
      if (
        !String(operation.name || "").trim() ||
        (isDirectoryOperation && !known) ||
        (!isDirectoryOperation && operation.source !== "custom") ||
        !Number.isFinite(durationHours) ||
        durationHours < (Number(operationField.minDurationHours) || 0.25) ||
        usedKeys[uniqueKey]
      ) {
        return {
          message: `Перевірте операції та їх тривалість у полі «${operationField.label}».`,
          fields: [operationField.id],
        };
      }
      usedKeys[uniqueKey] = true;
    }
  }

  for (let i = 0; i < BUSINESS_RULES.dateOrder.length; i += 1) {
    const rule = BUSINESS_RULES.dateOrder[i];
    const earlier = parseBusinessDate_(normalizedAnswers[rule.earlierField]);
    const later = parseBusinessDate_(normalizedAnswers[rule.laterField]);
    if (earlier && later && later < earlier) {
      return {
        message: rule.message,
        fields: [rule.earlierField, rule.laterField],
      };
    }
  }

  return { message: "", fields: [] };
}

function makeDirectoryRelationKey_(values) {
  return values.map((value) => String(value || "").trim()).join("\u001f");
}

function validateAnswers_(answers, directory) {
  const state = getBusinessValidationState_(answers, directory);
  if (state.message) throw new Error(state.message);
}

function normalizeBusinessAnswers_(answers) {
  const source = answers || {};
  const normalized = Object.assign({}, source);
  FORM_FIELDS.forEach((field) => {
    if (!isFieldVisible_(field, source)) {
      normalized[field.id] =
        field.type === "checkbox" ||
        field.type === "equipmentSearch" ||
        field.type === "operationSearch"
          ? []
          : "";
    }
  });
  return normalized;
}

function parseBusinessDate_(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}
