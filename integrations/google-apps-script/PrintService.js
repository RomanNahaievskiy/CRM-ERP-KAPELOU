const PRINT_TEMPLATE_DOC_ID = "1IJ-t-SH6tZ5bG7V6JHiUWaMiB_PJnyY-YsomlJJTDPk";
const PRINT_OUTPUT_FOLDER_ID = "1M_bS7IZSthuhpdAaOxIys2lrKitK-WWy";

const PRINT_SYSTEM_PLACEHOLDERS = [
  {
    id: "submissionId",
    label: "Номер протоколу",
    type: "text",
    source: "system",
  },
  {
    id: "protocolNumber",
    label: "Номер протоколу (псевдонім)",
    type: "text",
    source: "system",
  },
  {
    id: "createdAt",
    label: "Дата формування документа",
    type: "date",
    source: "system",
  },
  {
    id: "submittedAt",
    label: "Дата і час збереження відповіді",
    type: "datetime",
    source: "system",
  },
  {
    id: "responseRow",
    label: "Номер рядка відповіді",
    type: "number",
    source: "system",
  },
];

/**
 * Карта для підготовки Google Docs-шаблону протоколу.
 * Функцію можна запустити вручну в редакторі Apps Script і переглянути журнал.
 */
function getPrintPlaceholderMap() {
  const formPlaceholders = FORM_FIELDS.map((field) => ({
    placeholder: `{{${field.id}}}`,
    id: field.id,
    label: field.label,
    type: field.type,
    source: field.source || "form",
  }));
  const systemPlaceholders = PRINT_SYSTEM_PLACEHOLDERS.map((field) => ({
    placeholder: `{{${field.id}}}`,
    id: field.id,
    label: field.label,
    type: field.type,
    source: field.source,
  }));

  const map = systemPlaceholders.concat(formPlaceholders);
  console.log(JSON.stringify(map, null, 2));
  return map;
}

/**
 * Recommended print-file flow:
 * 1. Keep the official blank as a Google Docs template.
 * 2. Put placeholders into the template, for example {{customerName}}.
 * 3. Copy the template for every submitted form.
 * 4. Replace placeholders with values from the form and spreadsheet.
 * 5. Save the result as Google Doc and, if needed, export it as PDF.
 */
function createPrintFileFromAnswers_(answers, options) {
  validatePrintServiceConfig_();

  const normalizedOptions = options || {};
  const context = buildPrintContext_(answers, normalizedOptions);
  const docFile = copyPrintTemplate_(context);
  fillPrintTemplate_(docFile.getId(), context);

  if (normalizedOptions.exportPdf) {
    return exportPrintDocToPdf_(docFile, context);
  }

  return {
    docId: docFile.getId(),
    docUrl: docFile.getUrl(),
    pdfId: "",
    pdfUrl: "",
  };
}

function testCreatePrintFile(payload) {
  const answers = payload && payload.answers ? payload.answers : {};
  const now = new Date();
  return createPrintFileFromAnswers_(answers, {
    exportPdf: Boolean(payload && payload.exportPdf),
    metadata: {
      submissionId: `TEST-${Utilities.formatDate(now, Session.getScriptTimeZone(), "yyMMdd-HHmmss")}`,
      submittedAt: now,
      submittedAtText: Utilities.formatDate(
        now,
        Session.getScriptTimeZone(),
        "dd.MM.yyyy HH:mm:ss",
      ),
    },
  });
}

function authorizePrintService() {
  validatePrintServiceConfig_();

  if (PRINT_OUTPUT_FOLDER_ID) {
    DriveApp.getFolderById(PRINT_OUTPUT_FOLDER_ID).getName();
  }

  DocumentApp.openById(PRINT_TEMPLATE_DOC_ID).getName();
  SpreadsheetApp.openById(SPREADSHEET_ID).getName();

  return "Авторизація PrintService успішна.";
}

function inspectPrintTemplate() {
  if (!PRINT_TEMPLATE_DOC_ID) {
    throw new Error("Не вказано PRINT_TEMPLATE_DOC_ID для бланка.");
  }

  const template = DriveApp.getFileById(PRINT_TEMPLATE_DOC_ID);

  return {
    id: template.getId(),
    name: template.getName(),
    mimeType: template.getMimeType(),
    url: template.getUrl(),
  };
}

function validatePrintServiceConfig_() {
  if (!PRINT_TEMPLATE_DOC_ID) {
    throw new Error("Не вказано PRINT_TEMPLATE_DOC_ID для бланка.");
  }

  const template = DriveApp.getFileById(PRINT_TEMPLATE_DOC_ID);
  const mimeType = template.getMimeType();

  if (mimeType !== MimeType.GOOGLE_DOCS) {
    throw new Error(
      `Бланк має бути Google Docs-документом, а не файлом типу "${mimeType}". Відкрийте бланк у Google Docs, створіть Google Docs копію і вставте ID цієї копії в PRINT_TEMPLATE_DOC_ID.`,
    );
  }
}

function buildPrintContext_(answers, options) {
  const now = new Date();
  const normalizedAnswers = normalizeBusinessAnswers_(answers);
  const metadata = options.metadata || {
    submissionId: "",
    submittedAt: now,
    submittedAtText: Utilities.formatDate(
      now,
      Session.getScriptTimeZone(),
      "dd.MM.yyyy HH:mm:ss",
    ),
  };
  const context = {
    submissionId: metadata.submissionId || "",
    protocolNumber: metadata.submissionId || "",
    createdAt: Utilities.formatDate(
      now,
      Session.getScriptTimeZone(),
      "dd.MM.yyyy",
    ),
    submittedAt: metadata.submittedAtText || "",
    responseRow: options.responseRow || "",
    __tableData: {
      equipment: Array.isArray(normalizedAnswers.equipment)
        ? normalizedAnswers.equipment
        : [],
      faultyParts: Array.isArray(normalizedAnswers.faultyParts)
        ? normalizedAnswers.faultyParts
        : [],
      resolutionActions: Array.isArray(normalizedAnswers.resolutionActions)
        ? normalizedAnswers.resolutionActions
        : [],
      usedMaterials: Array.isArray(normalizedAnswers.usedMaterials)
        ? normalizedAnswers.usedMaterials
        : [],
    },
  };

  // Junior note:
  // Кожне поле з FORM_FIELDS автоматично доступне в Google Docs шаблоні як {{fieldId}}.
  // Наприклад, якщо додали поле id: "equipment", у бланку можна написати {{equipment}}.
  FORM_FIELDS.forEach((field) => {
    const value = normalizedAnswers[field.id];
    context[field.id] =
      field.type === "date"
        ? formatPrintDate_(value)
        : normalizePrintValue_(value);
  });

  // У чинному шаблоні {{performer}} означає одну особу, яка підписує
  // протокол. Повний перелік фактичних виконавців доступний як {{performers}}.
  context.performers = normalizePrintValue_(normalizedAnswers.performer);
  context.performer = context.protocolSignatory || "";

  return context;
}

function copyPrintTemplate_(context) {
  const template = DriveApp.getFileById(PRINT_TEMPLATE_DOC_ID);
  const fileName = [
    context.submissionId ? `Протокол № ${context.submissionId}` : "Протокол",
    context.customerName,
    context.requestDate || context.createdAt,
  ]
    .filter(Boolean)
    .join(" - ");

  if (PRINT_OUTPUT_FOLDER_ID) {
    return template.makeCopy(
      fileName,
      DriveApp.getFolderById(PRINT_OUTPUT_FOLDER_ID),
    );
  }

  return template.makeCopy(fileName);
}

function fillPrintTemplate_(docId, context) {
  const document = DocumentApp.openById(docId);
  const body = document.getBody();

  fillEquipmentTable_(body, context.__tableData.equipment);
  fillFaultyPartsTable_(body, context.__tableData.faultyParts);
  fillOperationsTable_(body, context.__tableData.resolutionActions);
  fillMaterialsTable_(body, context.__tableData.usedMaterials);

  Object.keys(context).forEach((key) => {
    if (key.indexOf("__") === 0) return;
    body.replaceText(`{{${key}}}`, sanitizeTemplateValue_(context[key]));
  });

  document.saveAndClose();
}

function fillEquipmentTable_(body, equipment) {
  const marker = "{{equipment}}";
  const location = findTableMarker_(body, marker);
  if (!location) return;

  const table = location.table;
  const firstDataRowIndex = location.rowIndex;
  const templateRow = table.getRow(firstDataRowIndex).copy();
  const rows = Array.isArray(equipment) ? equipment : [];
  const availableRows = Math.max(1, table.getNumRows() - firstDataRowIndex);
  const missingRows = Math.max(0, rows.length - availableRows);

  for (let i = 0; i < missingRows; i += 1) {
    table.appendTableRow(templateRow.copy());
  }

  const rowsToClear = Math.max(availableRows + missingRows, 1);
  for (let i = 0; i < rowsToClear; i += 1) {
    clearTableRow_(table.getRow(firstDataRowIndex + i));
  }

  rows.forEach((item, index) => {
    const row = table.getRow(firstDataRowIndex + index);
    setTableCellText_(row, 0, String(index + 1));
    setTableCellText_(row, 1, item.name || "");
    // Серійний номер поки не збирається формою.
    setTableCellText_(row, 2, item.serialNumber || "");
    // Поточний equipmentSearch не збирає кількість та одиницю обладнання.
    setTableCellText_(row, 3, formatQuantityWithUnit_(item));
  });
}

function fillMaterialsTable_(body, materials) {
  const rows = Array.isArray(materials) ? materials : [];
  fillThreeColumnTable_(
    body,
    "{{usedMaterials}}",
    rows,
    (item, index) => [
      String(index + 1),
      item.name || "",
      formatQuantityWithUnit_(item),
    ],
    summarizeQuantitiesByUnit_(rows),
  );
}

function fillFaultyPartsTable_(body, faultyParts) {
  const rows = Array.isArray(faultyParts) ? faultyParts : [];
  fillThreeColumnTable_(
    body,
    "{{faultyParts}}",
    rows,
    (item, index) => [
      String(index + 1),
      item.name || "",
      formatQuantityWithUnit_(item),
    ],
    summarizeQuantitiesByUnit_(rows),
  );
}

function fillOperationsTable_(body, operations) {
  const rows = Array.isArray(operations) ? operations : [];
  const totalDuration = rows.reduce(
    (sum, item) => sum + (Number(item.durationHours) || 0),
    0,
  );
  fillThreeColumnTable_(
    body,
    "{{resolutionActions}}",
    rows,
    (item, index) => [
      String(index + 1),
      item.name || "",
      item.durationHours !== undefined && item.durationHours !== null
        ? `${item.durationHours} год`
        : "",
    ],
    rows.length ? `${totalDuration} год` : "",
  );
}

function fillThreeColumnTable_(body, marker, items, mapRow, totalText) {
  const location = findTableMarker_(body, marker);
  if (!location) return;

  const table = location.table;
  const firstDataRowIndex = location.rowIndex;
  const templateRow = table.getRow(firstDataRowIndex).copy();
  let totalRowIndex = findTableRowContaining_(
    table,
    "Разом",
    firstDataRowIndex + 1,
  );
  if (totalRowIndex === -1) totalRowIndex = table.getNumRows();

  const rows = Array.isArray(items) ? items : [];
  const availableRows = Math.max(1, totalRowIndex - firstDataRowIndex);
  const missingRows = Math.max(0, rows.length - availableRows);
  for (let i = 0; i < missingRows; i += 1) {
    table.insertTableRow(totalRowIndex, templateRow.copy());
    totalRowIndex += 1;
  }

  const rowsToClear = Math.max(availableRows + missingRows, 1);
  for (let i = 0; i < rowsToClear; i += 1) {
    clearTableRow_(table.getRow(firstDataRowIndex + i));
  }

  rows.forEach((item, index) => {
    const row = table.getRow(firstDataRowIndex + index);
    const values = mapRow(item, index);
    setTableCellText_(row, 0, values[0]);
    setTableCellText_(row, 1, values[1]);
    setTableCellText_(row, 2, values[2]);
  });

  if (totalRowIndex < table.getNumRows()) {
    const totalRow = table.getRow(totalRowIndex);
    if (totalRow.getNumCells()) {
      setTableCellText_(
        totalRow,
        totalRow.getNumCells() - 1,
        totalText,
      );
    }
  }
}

function formatQuantityWithUnit_(item) {
  const hasQuantity =
    item.quantity !== undefined &&
    item.quantity !== null &&
    item.quantity !== "";
  if (!hasQuantity) return "";
  return `${item.quantity}${item.unit ? ` ${item.unit}` : ""}`;
}

function findTableMarker_(body, marker) {
  const tables = body.getTables();
  for (let tableIndex = 0; tableIndex < tables.length; tableIndex += 1) {
    const table = tables[tableIndex];
    for (let rowIndex = 0; rowIndex < table.getNumRows(); rowIndex += 1) {
      const row = table.getRow(rowIndex);
      for (let cellIndex = 0; cellIndex < row.getNumCells(); cellIndex += 1) {
        if (row.getCell(cellIndex).getText().indexOf(marker) !== -1) {
          return { table, rowIndex, cellIndex };
        }
      }
    }
  }
  return null;
}

function findTableRowContaining_(table, text, startIndex) {
  for (let rowIndex = startIndex || 0; rowIndex < table.getNumRows(); rowIndex += 1) {
    const row = table.getRow(rowIndex);
    for (let cellIndex = 0; cellIndex < row.getNumCells(); cellIndex += 1) {
      if (row.getCell(cellIndex).getText().indexOf(text) !== -1) {
        return rowIndex;
      }
    }
  }
  return -1;
}

function clearTableRow_(row) {
  for (let cellIndex = 0; cellIndex < row.getNumCells(); cellIndex += 1) {
    row.getCell(cellIndex).setText("");
  }
}

function setTableCellText_(row, cellIndex, value) {
  if (cellIndex >= 0 && cellIndex < row.getNumCells()) {
    row.getCell(cellIndex).setText(String(value || ""));
  }
}

function summarizeQuantitiesByUnit_(items) {
  const totals = {};
  items.forEach((item) => {
    const quantity = Number(item.quantity);
    if (!Number.isFinite(quantity)) return;
    const unit = item.unit || "";
    totals[unit] = (totals[unit] || 0) + quantity;
  });
  return Object.keys(totals)
    .map((unit) => `${totals[unit]}${unit ? ` ${unit}` : ""}`)
    .join("; ");
}

function exportPrintDocToPdf_(docFile, context) {
  const pdfBlob = docFile
    .getBlob()
    .getAs(MimeType.PDF)
    .setName(`${docFile.getName()}.pdf`);

  const pdfFile = PRINT_OUTPUT_FOLDER_ID
    ? DriveApp.getFolderById(PRINT_OUTPUT_FOLDER_ID).createFile(pdfBlob)
    : DriveApp.createFile(pdfBlob);

  return {
    docId: docFile.getId(),
    docUrl: docFile.getUrl(),
    pdfId: pdfFile.getId(),
    pdfUrl: pdfFile.getUrl(),
  };
}

function formatPrintDate_(value) {
  if (!value) {
    return "";
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return Utilities.formatDate(date, Session.getScriptTimeZone(), "dd.MM.yyyy");
}

function normalizePrintValue_(value) {
  if (Array.isArray(value)) {
    return value.map(formatCatalogItem_).join(", ");
  }

  return value || "";
}

function sanitizeTemplateValue_(value) {
  return String(value || "").replace(/\$/g, "$$$$");
}
