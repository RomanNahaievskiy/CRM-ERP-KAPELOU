const SPREADSHEET_ID = "1ZobT1XTvex6_v1UqaRIyhZAXqjxixO9tlQVTjWeqAgU";
// Вкажіть ID окремої таблиці з довідниками. Поки він порожній,
// довідники читаються з таблиці відповідей для зворотної сумісності.
const DIRECTORY_SPREADSHEET_ID = "1EaQI6pffcruDkn7J6R6nme35Mm0v4peEurVsuyJgcuA";
const RESPONSES_SHEET_NAME = "Відповіді";
const MATERIAL_USAGE_SHEET_NAME = "Використані матеріали та запасні частини";
const PERFORMED_OPERATIONS_SHEET_NAME = "Виконані операції";
const SUBMISSION_ID_LABEL = "Номер протоколу";
const MATERIAL_USAGE_HEADER = [
  SUBMISSION_ID_LABEL,
  "Мітка часу",
  "materialId",
  "Матеріал / запасна частина",
  "Кількість",
  "Одиниця обліку",
];
const PERFORMED_OPERATIONS_HEADER = [
  SUBMISSION_ID_LABEL,
  "Мітка часу",
  "operationId",
  "Найменування операції",
  "Тривалість операції, год",
  "Кількість виконавців",
  "Нормативне значення, год",
  "Джерело",
];

// Службові поля, які додаються сервером під час збереження.
// Junior note:
// - Ці поля НЕ показуються користувачу у формі.
// - submittedAt створюється сервером у момент збереження.
const RESPONSE_META_FIELDS = [
  {
    id: "submittedAt",
    label: "Мітка часу",
  },
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index")
    .addMetaTag(
      "viewport",
      "width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover",
    )
    .setTitle("Форма звернення")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getFormConfig() {
  const directorySpreadsheet = openDirectorySpreadsheet_();
  const directory = readDirectoryData_(directorySpreadsheet);
  const fields = FORM_FIELDS.map((field) => hydrateField_(field, directory));
  const fieldsById = makeFieldsById_(fields);

  return {
    title: "Форма звернення",
    description:
      "Заповніть дані звернення. Поля, позначені зірочкою (*), є обов'язковими для заповнення.",
    fields,
    steps: buildFormSteps_(fieldsById),
    businessRules: BUSINESS_RULES,
  };
}

function submitResponse(payload) {
  if (!payload || !payload.answers) {
    throw new Error("Немає даних для збереження.");
  }

  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const directory = readDirectoryData_(openDirectorySpreadsheet_());
  const answers = normalizeBusinessAnswers_(payload.answers);
  ensureProtocolSignatoryPerformer_(answers);
  const performerCount = Array.isArray(answers.performer)
    ? answers.performer.length
    : 0;
  if (Array.isArray(answers.resolutionActions)) {
    answers.resolutionActions = answers.resolutionActions.map((operation) =>
      Object.assign({}, operation, { performerCount }),
    );
  }
  validateAnswers_(answers, directory);

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let metadata;
  let sheet;
  let responseRow;
  try {
    sheet = getOrCreateSheet_(spreadsheet, RESPONSES_SHEET_NAME);
    ensureResponseHeader_(sheet);
    metadata = getSubmissionMetadata_(spreadsheet);

    const row = [
      metadata.submittedAt,
      ...FORM_FIELDS.map((field) => normalizeAnswerForSheet_(answers[field.id])),
      metadata.submissionId,
    ];
    sheet.appendRow(row);
    responseRow = sheet.getLastRow();
    saveMaterialUsage_(spreadsheet, answers.usedMaterials, metadata);
    savePerformedOperations_(spreadsheet, answers.resolutionActions, metadata);
  } finally {
    lock.releaseLock();
  }

  let printResult = null;
  let printError = "";
  try {
    printResult = createPrintFileFromAnswers_(answers, {
      exportPdf: true,
      metadata,
      responseRow,
    });
  } catch (error) {
    printError =
      error && error.message
        ? error.message
        : "Не вдалося сформувати документ після збереження відповіді.";
    console.error(printError);
  }

  return {
    ok: true,
    message: printError
      ? "Відповідь збережено, але документ не сформовано."
      : "Відповідь збережено та документ сформовано.",
    metadata: {
      submissionId: metadata.submissionId,
      submittedAtText: metadata.submittedAtText,
    },
    printResult,
    printError,
  };
}

function ensureProtocolSignatoryPerformer_(answers) {
  const protocolSignatory = String(answers.protocolSignatory || "").trim();
  const selectedPerformers = Array.isArray(answers.performer)
    ? answers.performer.slice()
    : [];
  if (protocolSignatory && selectedPerformers.indexOf(protocolSignatory) === -1) {
    selectedPerformers.unshift(protocolSignatory);
  }
  answers.performer = selectedPerformers;
  return answers;
}

function openDirectorySpreadsheet_() {
  return SpreadsheetApp.openById(DIRECTORY_SPREADSHEET_ID || SPREADSHEET_ID);
}

function hydrateField_(field, directory) {
  const hydrated = Object.assign({}, field);

  if (field.source === "customers") {
    hydrated.options = directory.customers;
  }

  if (field.source === "addressesByCustomer") {
    hydrated.optionsByParent = directory.addressesByCustomer;
  }

  if (field.source === "representativesByAddress") {
    hydrated.optionsByParent = directory.representativesByAddress;
  }

  if (field.source === "performers") {
    hydrated.options = directory.performers;
  }

  if (field.source === "requestTypes") {
    hydrated.options = directory.requestTypes;
  }
  if (field.source === "equipments") {
    hydrated.options = directory.equipments || [];
  }
  if (field.source === "materials") {
    hydrated.options = directory.materials || [];
  }
  if (field.source === "operations") {
    hydrated.options = directory.operations || [];
  }

  return hydrated;
}

function makeFieldsById_(fields) {
  return fields.reduce((acc, field) => {
    acc[field.id] = field;
    return acc;
  }, {});
}

function buildFormSteps_(fieldsById) {
  return FORM_STEPS.map((step, index) => ({
    id: step.id || `step_${index + 1}`,
    title: step.title,
    description: step.description || "",
    visibleWhen: step.visibleWhen || null,
    fields: step.fields.map((fieldId) => {
      const field = fieldsById[fieldId];

      if (!field) {
        throw new Error(
          `Поле "${fieldId}" додано в FORM_STEPS, але його немає у FORM_FIELDS.`,
        );
      }

      return field;
    }),
  }));
}

function readDirectoryData_(spreadsheet) {
  const directory = {
    customers: [],
    addressesByCustomer: {},
    representativesByAddress: {},
    performers: [],
    requestTypes: [],
    equipments: [],
    materials: [],
    operations: [],
  };

  spreadsheet.getSheets().forEach((sheet) => {
    if (
      sheet.getName() === RESPONSES_SHEET_NAME ||
      sheet.getName() === MATERIAL_USAGE_SHEET_NAME ||
      sheet.getName() === PERFORMED_OPERATIONS_SHEET_NAME
    ) {
      return;
    }

    const values = sheet
      .getDataRange()
      .getDisplayValues()
      .filter((row) => row.some(Boolean));
    if (values.length < 2) {
      return;
    }

    const headers = values[0].map(normalizeHeader_);
    const headerMap = makeHeaderMap_(headers);
    const sheetKind = getDirectorySheetKind_(sheet.getName());

    values.slice(1).forEach((row) => {
      const customer = getCell_(row, headerMap, [
        "назва_замовника",
        "замовник",
        "клієнт",
        "клиент",
        "customer",
        "client",
        "company",
      ]);
      const address = getCell_(row, headerMap, [
        "адреса",
        "адрес",
        "локація",
        "локация",
        "обєкт",
        "обект",
        "object",
        "location",
        "address",
      ]);
      const performer = getCell_(row, headerMap, [
        "виконавець",
        "виконавець_робіт",
        "майстер",
        "мастер",
        "performer",
        "executor",
      ]);
      const representative = getCell_(row, headerMap, [
        "уповноважена_особа",
        "уповноважений представник",
        "представник_замовника",
        "контактна_особа",
        "authorized_person",
        "customer_representative",
        "representative",
        "contact_person",
      ]);
      const requestType = getCell_(row, headerMap, [
        "тип_зверненя",
        "тип_звернення",
        "тип",
        "type",
        "request_type",
      ]);
      const equipment = getCell_(
        row,
        headerMap,
        [
          "обладнання",
          "використане обладнання",
          "equipment",
          "used_equipment",
        ].concat(
          sheetKind === "equipment" ? ["назва", "найменування", "name"] : [],
        ),
      );
      const material = getCell_(
        row,
        headerMap,
        [
          "матеріал",
          "товари та розхідні матеріали",
          "материал",
          "запасна_частина",
          "запчастина",
          "material",
          "spare_part",
        ].concat(
          sheetKind === "materials" ? ["назва", "найменування", "name"] : [],
        ),
      );
      const genericIdHeaders = ["артикул", "код", "id", "article", "sku"];
      const equipmentId = getCell_(
        row,
        headerMap,
        [
          "код_обладнання",
          "id_обладнання",
          "артикул_обладнання",
          "equipment_id",
          "equipmentid",
        ].concat(
          sheetKind === "equipment" || (equipment && !material)
            ? genericIdHeaders
            : [],
        ),
      );
      const materialId = getCell_(
        row,
        headerMap,
        [
          "код_матеріалу",
          "id_матеріалу",
          "артикул_матеріалу",
          "артикул_запчастини",
          "material_id",
          "spare_part_id",
          "material_sku",
        ].concat(
          sheetKind === "materials" || (material && !equipment)
            ? genericIdHeaders
            : [],
        ),
      );
      const operation = getCell_(
        row,
        headerMap,
        ["найменування_операції", "операція", "operation"].concat(
          sheetKind === "operations" ? ["назва", "найменування", "name"] : [],
        ),
      );
      const operationId = getCell_(
        row,
        headerMap,
        [
          "код_операції",
          "код операції",
          "operation_id",
          "operation_code",
        ].concat(sheetKind === "operations" ? ["код", "id"] : []),
      );
      const operationLaborHours = getCell_(row, headerMap, [
        "кількість люд.- год.",
        "кількість люд.-год.",
        "кількість люд. год.",
        "кількість людогодин",
        "кількість_люд._год.",
        "кількість_люд_год",
        "люд._год.",
        "люд_год",
        "labor_hours",
        "hours",
      ]);

      if (customer) {
        addUnique_(directory.customers, customer);
        if (!directory.addressesByCustomer[customer]) {
          directory.addressesByCustomer[customer] = [];
        }
        if (address) {
          addUnique_(directory.addressesByCustomer[customer], address);
        }
      }

      if (performer) {
        addUnique_(directory.performers, performer);
      }

      if (address && representative) {
        const representativeKey = makeDirectoryRelationKey_([
          customer,
          address,
        ]);
        if (!directory.representativesByAddress[representativeKey]) {
          directory.representativesByAddress[representativeKey] = [];
        }
        addUnique_(
          directory.representativesByAddress[representativeKey],
          representative,
        );
      }

      if (requestType) {
        addUnique_(directory.requestTypes, requestType);
      }
      if (equipment) {
        addUniqueEquipment_(directory.equipments, {
          id: equipmentId || equipment,
          name: equipment,
        });
      }
      if (material) {
        addUniqueEquipment_(directory.materials, {
          id: materialId || material,
          name: material,
        });
      }
      if (operation) {
        addUniqueOperation_(directory.operations, {
          id: operationId || operation,
          name: operation,
          normativeHours:
            Number(String(operationLaborHours).replace(",", ".")) || 0,
        });
      }
    });
  });

  directory.customers.sort();
  directory.performers.sort();
  directory.requestTypes.sort();
  directory.equipments.sort((a, b) => a.name.localeCompare(b.name, "uk"));
  directory.materials.sort((a, b) => a.name.localeCompare(b.name, "uk"));
  directory.operations.sort((a, b) => a.name.localeCompare(b.name, "uk"));
  Object.keys(directory.addressesByCustomer).forEach((customer) => {
    directory.addressesByCustomer[customer].sort();
  });
  Object.keys(directory.representativesByAddress).forEach((relationKey) => {
    directory.representativesByAddress[relationKey].sort();
  });

  return directory;
}

function ensureResponseHeader_(sheet) {
  const header = [
    ...RESPONSE_META_FIELDS.map((field) => field.label),
    ...FORM_FIELDS.map((field) => field.label),
    SUBMISSION_ID_LABEL,
  ];

  ensureExactHeader_(sheet, header);
  sheet
    .getRange(2, header.length, Math.max(1, sheet.getMaxRows() - 1), 1)
    .setNumberFormat("@");
}

function makeHeaderMap_(headers) {
  return headers.reduce((acc, header, index) => {
    if (header) {
      acc[header] = index;
    }
    return acc;
  }, {});
}

function getCell_(row, headerMap, names) {
  for (let i = 0; i < names.length; i += 1) {
    const key = normalizeHeader_(names[i]);
    if (Object.prototype.hasOwnProperty.call(headerMap, key)) {
      return String(row[headerMap[key]] || "").trim();
    }
  }
  return "";
}

function getOrCreateSheet_(spreadsheet, name) {
  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
}

function addUnique_(items, value) {
  if (value && items.indexOf(value) === -1) {
    items.push(value);
  }
}

function addUniqueEquipment_(items, equipment) {
  if (
    equipment.id &&
    equipment.name &&
    !items.some((item) => item.id === equipment.id)
  ) {
    items.push(equipment);
  }
}

function addUniqueOperation_(items, operation) {
  if (
    operation.id &&
    operation.name &&
    operation.normativeHours > 0 &&
    !items.some((item) => item.id === operation.id)
  ) {
    items.push(operation);
  }
}

function saveMaterialUsage_(spreadsheet, materials, metadata) {
  if (!Array.isArray(materials) || materials.length === 0) return;

  const sheet = getOrCreateSheet_(spreadsheet, MATERIAL_USAGE_SHEET_NAME);
  ensureMaterialUsageHeader_(sheet);
  const rows = materials.map((item) => [
    metadata.submissionId,
    metadata.submittedAt,
    item.id,
    item.name,
    Number(item.quantity),
    item.unit,
  ]);
  sheet
    .getRange(
      sheet.getLastRow() + 1,
      1,
      rows.length,
      MATERIAL_USAGE_HEADER.length,
    )
    .setValues(rows);
}

function ensureMaterialUsageHeader_(sheet) {
  ensureExactHeader_(sheet, MATERIAL_USAGE_HEADER);
  sheet
    .getRange(2, 1, Math.max(1, sheet.getMaxRows() - 1), 1)
    .setNumberFormat("@");
}

function savePerformedOperations_(spreadsheet, operations, metadata) {
  if (!Array.isArray(operations) || operations.length === 0) return;

  const sheet = getOrCreateSheet_(spreadsheet, PERFORMED_OPERATIONS_SHEET_NAME);
  ensurePerformedOperationsHeader_(sheet);
  const rows = operations.map((operation) => [
    metadata.submissionId,
    metadata.submittedAt,
    operation.id || "",
    operation.name,
    Number(operation.durationHours),
    Number(operation.performerCount) || 0,
    operation.normativeHours === null ? "" : Number(operation.normativeHours),
    operation.source,
  ]);
  sheet
    .getRange(
      sheet.getLastRow() + 1,
      1,
      rows.length,
      PERFORMED_OPERATIONS_HEADER.length,
    )
    .setValues(rows);
}

function ensurePerformedOperationsHeader_(sheet) {
  ensureExactHeader_(sheet, PERFORMED_OPERATIONS_HEADER);
  sheet
    .getRange(2, 1, Math.max(1, sheet.getMaxRows() - 1), 1)
    .setNumberFormat("@");
}

function ensureExactHeader_(sheet, header) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(header);
    return;
  }
  const current = sheet.getRange(1, 1, 1, header.length).getDisplayValues()[0];
  if (
    header.some((value, index) => current[index] && current[index] !== value)
  ) {
    throw new Error(
      `Заголовки аркуша "${sheet.getName()}" не відповідають очікуваній структурі.`,
    );
  }
  if (header.some((value, index) => current[index] !== value)) {
    sheet.getRange(1, 1, 1, header.length).setValues([header]);
  }
}

function normalizeAnswerForSheet_(value) {
  if (Array.isArray(value)) {
    return value.map(formatCatalogItem_).join(", ");
  }

  return value || "";
}

function formatCatalogItem_(item) {
  if (!item || typeof item !== "object") return item || "";

  const name = item.name || "";
  if (item.durationHours !== undefined && item.durationHours !== null) {
    return `${name} — ${item.durationHours} год`;
  }
  const hasQuantity =
    item.quantity !== undefined &&
    item.quantity !== null &&
    item.quantity !== "";
  if (!hasQuantity) return name;

  return `${name} — ${item.quantity}${item.unit ? ` ${item.unit}` : ""}`;
}

function getSubmissionMetadata_(spreadsheet) {
  const submittedAt = new Date();
  const timeZone = Session.getScriptTimeZone();
  const shortYear = Utilities.formatDate(submittedAt, timeZone, "yy");
  const sequence = getNextProtocolSequence_(spreadsheet, shortYear);

  return {
    submissionId: formatProtocolNumber_(shortYear, sequence),
    submittedAt,
    submittedAtText: Utilities.formatDate(
      submittedAt,
      timeZone,
      "dd.MM.yyyy HH:mm:ss",
    ),
  };
}

function formatProtocolNumber_(shortYear, sequence) {
  return `${String(shortYear).padStart(2, "0")}-${String(sequence).padStart(4, "0")}`;
}

/**
 * Викликається лише всередині ScriptLock у submitResponse(). Номер рахується
 * за фактичними записами, тому після очищення тестових аркушів автоматично
 * починається з 0001 і не залежить від окремого збереженого лічильника.
 */
function getNextProtocolSequence_(spreadsheet, shortYear) {
  const sheet = getOrCreateSheet_(spreadsheet, RESPONSES_SHEET_NAME);
  if (sheet.getLastRow() <= 1) return 1;

  const headers = sheet
    .getRange(1, 1, 1, sheet.getLastColumn())
    .getDisplayValues()[0];
  const numberColumn = headers.indexOf(SUBMISSION_ID_LABEL) + 1;
  if (!numberColumn) {
    throw new Error(`На аркуші "${RESPONSES_SHEET_NAME}" немає колонки "${SUBMISSION_ID_LABEL}".`);
  }

  const values = sheet
    .getRange(2, numberColumn, sheet.getLastRow() - 1, 1)
    .getDisplayValues();
  return getNextProtocolSequenceFromValues_(values, shortYear);
}

function getNextProtocolSequenceFromValues_(values, shortYear) {
  const pattern = new RegExp(`^${shortYear}-(\\d+)$`);
  const maxSequence = values.reduce((max, row) => {
    const rawValue = Array.isArray(row) ? row[0] : row;
    const match = String(rawValue || "").trim().match(pattern);
    return match ? Math.max(max, Number(match[1]) || 0) : max;
  }, 0);
  return maxSequence + 1;
}

function normalizeHeader_(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[’'`]/g, "")
    .replace(/\s+/g, "_");
}

function getDirectorySheetKind_(sheetName) {
  const normalized = normalizeHeader_(sheetName);
  if (normalized.includes("операц") || normalized.includes("operation")) {
    return "operations";
  }
  if (
    normalized.includes("матеріал") ||
    normalized.includes("материал") ||
    normalized.includes("запчаст") ||
    normalized.includes("товар")
  ) {
    return "materials";
  }
  if (
    normalized.includes("обладнан") ||
    normalized.includes("оборудован") ||
    normalized.includes("equipment")
  ) {
    return "equipment";
  }
  return "mixed";
}
