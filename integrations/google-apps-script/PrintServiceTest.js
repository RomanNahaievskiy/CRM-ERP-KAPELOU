/**
 * Інтеграційний тест Google Docs-шаблону протоколу.
 *
 * Запуск у редакторі Apps Script:
 *   runProtocolTemplateTest
 *
 * Тест не записує відповідь у таблицю, але створює тестові Google Doc і PDF
 * у PRINT_OUTPUT_FOLDER_ID, щоб результат можна було перевірити візуально.
 */
function runProtocolTemplateTest() {
  const markerChecks = inspectProtocolTableMarkers_();
  const placeholderChecks = inspectProtocolRequiredPlaceholders_();
  const answers = createProtocolTemplateTestAnswers_();
  const performerSyncChecks = assertProtocolSignatorySync_(answers);
  const protocolNumberChecks = assertProtocolNumberFormat_();
  const metadata = {
    submissionId: "26-9001",
    submittedAt: new Date(),
    submittedAtText: Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "dd.MM.yyyy HH:mm:ss",
    ),
  };

  const result = createPrintFileFromAnswers_(answers, {
    exportPdf: true,
    metadata,
    responseRow: "TEST",
  });

  assertProtocolTest_(result && result.docId, "Google Doc не створено.");
  assertProtocolTest_(result && result.docUrl, "Не отримано URL Google Doc.");
  assertProtocolTest_(result && result.pdfId, "PDF не створено.");
  assertProtocolTest_(result && result.pdfUrl, "Не отримано URL PDF.");
  const contextChecks = assertProtocolPrintContext_(answers, metadata);
  const documentChecks = assertGeneratedProtocolDocument_(
    result.docId,
    answers,
    metadata,
  );

  const report = {
    ok: true,
    message: "Тестовий протокол і PDF успішно створено.",
    markerChecks,
    placeholderChecks,
    performerSyncChecks,
    protocolNumberChecks,
    contextChecks,
    documentChecks,
    docId: result.docId,
    docUrl: result.docUrl,
    pdfId: result.pdfId,
    pdfUrl: result.pdfUrl,
  };
  console.log(JSON.stringify(report, null, 2));
  return report;
}

/**
 * Швидкий тест відповідності даних плейсхолдерам без створення Google Doc/PDF.
 * Запуск у редакторі Apps Script: runProtocolPrintContextTest
 */
function runProtocolPrintContextTest() {
  const answers = createProtocolTemplateTestAnswers_();
  const performerSyncChecks = assertProtocolSignatorySync_(answers);
  const protocolNumberChecks = assertProtocolNumberFormat_();
  const checks = assertProtocolPrintContext_(answers, {
    submissionId: "26-9002",
    submittedAt: new Date(),
    submittedAtText: "20.07.2026 12:00:00",
  });
  const report = {
    ok: true,
    performerSyncChecks,
    protocolNumberChecks,
    checks,
  };
  console.log(JSON.stringify(report, null, 2));
  return report;
}

function assertProtocolNumberFormat_() {
  assertProtocolTest_(
    formatProtocolNumber_("26", 1) === "26-0001",
    "Перший номер протоколу має формат 26-0001.",
  );
  assertProtocolTest_(
    formatProtocolNumber_("27", 42) === "27-0042",
    "Номер протоколу неправильно доповнюється нулями.",
  );
  assertProtocolTest_(
    SUBMISSION_ID_LABEL === "Номер протоколу",
    "Колонка зв'язку повинна називатися «Номер протоколу».",
  );
  const nextSequence = getNextProtocolSequenceFromValues_(
    [["26-0001"], ["25-9999"], ["26-0009"], ["помилкове значення"]],
    "26",
  );
  assertProtocolTest_(
    nextSequence === 10,
    "Наступний номер повинен визначатися за найбільшим номером поточного року.",
  );
  assertProtocolTest_(
    getNextProtocolSequenceFromValues_([["26-9999"]], "27") === 1,
    "На початку нового року нумерація повинна починатися з 0001.",
  );
  return {
    first: "26-0001",
    example: "27-0042",
    nextAfterGap: "26-0010",
    newYear: "27-0001",
    columnLabel: SUBMISSION_ID_LABEL,
  };
}

function assertProtocolSignatorySync_(sourceAnswers) {
  const answers = Object.assign({}, sourceAnswers, {
    performer: [sourceAnswers.performer[1]],
  });
  ensureProtocolSignatoryPerformer_(answers);

  assertProtocolTest_(
    answers.performer[0] === answers.protocolSignatory,
    "Сервер не додав підписанта до переліку виконавців.",
  );
  ensureProtocolSignatoryPerformer_(answers);
  const occurrences = answers.performer.filter(
    (performer) => performer === answers.protocolSignatory,
  ).length;
  assertProtocolTest_(
    occurrences === 1,
    "Повторна синхронізація створила дублікат підписанта.",
  );

  return {
    signatoryAdded: true,
    duplicatePrevented: true,
    performers: answers.performer,
  };
}

/**
 * Окрема швидка перевірка структури шаблону без створення копії документа.
 */
function inspectProtocolTableMarkers() {
  const result = inspectProtocolTableMarkers_();
  console.log(JSON.stringify(result, null, 2));
  return result;
}

function inspectProtocolTableMarkers_() {
  validatePrintServiceConfig_();
  const body = DocumentApp.openById(PRINT_TEMPLATE_DOC_ID).getBody();
  const markers = [
    { marker: "{{equipment}}", minCells: 4, requiresTotal: false },
    { marker: "{{faultyParts}}", minCells: 3, requiresTotal: true },
    { marker: "{{resolutionActions}}", minCells: 3, requiresTotal: true },
    { marker: "{{usedMaterials}}", minCells: 3, requiresTotal: true },
  ];

  return markers.map((definition) => {
    const marker = definition.marker;
    const location = findTableMarker_(body, marker);
    assertProtocolTest_(
      location,
      `У шаблоні не знайдено табличний маркер ${marker}.`,
    );

    const row = location.table.getRow(location.rowIndex);
    assertProtocolTest_(
      row.getNumCells() >= definition.minCells,
      `Рядок маркера ${marker} повинен містити щонайменше ${definition.minCells} клітинки.`,
    );

    const totalRowIndex = definition.requiresTotal
      ? findTableRowContaining_(
          location.table,
          "Разом",
          location.rowIndex + 1,
        )
      : -1;
    if (definition.requiresTotal) {
      assertProtocolTest_(
        totalRowIndex !== -1,
        `Після ${marker} не знайдено рядок «Разом».`,
      );
    }

    return {
      marker,
      found: true,
      rowIndex: location.rowIndex,
      cellIndex: location.cellIndex,
      totalRowIndex,
    };
  });
}

function inspectProtocolRequiredPlaceholders_() {
  validatePrintServiceConfig_();
  const templateText = DocumentApp.openById(PRINT_TEMPLATE_DOC_ID)
    .getBody()
    .getText();
  const required = ["{{performer}}"];
  const protocolNumberAlternatives = [
    "{{submissionId}}",
    "{{protocolNumber}}",
  ];

  required.forEach((placeholder) => {
    assertProtocolTest_(
      templateText.indexOf(placeholder) !== -1,
      `У шаблоні відсутній обов'язковий плейсхолдер ${placeholder}.`,
    );
  });

  const numberPlaceholder = protocolNumberAlternatives.find(
    (placeholder) => templateText.indexOf(placeholder) !== -1,
  );
  assertProtocolTest_(
    numberPlaceholder,
    `У шаблоні відсутній номер протоколу. Додайте ${protocolNumberAlternatives.join(" або ")}.`,
  );

  return required
    .concat(numberPlaceholder)
    .map((placeholder) => ({ placeholder, found: true }));
}

function assertProtocolPrintContext_(answers, metadata) {
  const context = buildPrintContext_(answers, {
    metadata,
    responseRow: "TEST",
  });
  const expectedSignatory = answers.protocolSignatory;
  const expectedPerformers = answers.performer.join(", ");
  const expectedProtocolNumber = metadata.submissionId;

  assertProtocolTest_(
    context.submissionId === expectedProtocolNumber,
    "{{submissionId}} не містить номер протоколу.",
  );
  assertProtocolTest_(
    context.protocolNumber === expectedProtocolNumber,
    "{{protocolNumber}} не містить номер протоколу.",
  );

  assertProtocolTest_(
    context.protocolSignatory === expectedSignatory,
    "{{protocolSignatory}} не містить вибраного підписанта.",
  );
  assertProtocolTest_(
    context.performer === expectedSignatory,
    "Сумісний плейсхолдер {{performer}} не містить вибраного підписанта.",
  );
  assertProtocolTest_(
    context.performers === expectedPerformers,
    "{{performers}} не містить повного переліку виконавців.",
  );
  assertProtocolTest_(
    context.performer !== context.performers,
    "Підписант помилково сформований як повний перелік виконавців.",
  );

  return {
    submissionId: context.submissionId,
    protocolNumber: context.protocolNumber,
    protocolSignatory: context.protocolSignatory,
    performer: context.performer,
    performers: context.performers,
  };
}

function assertGeneratedProtocolDocument_(docId, answers, metadata) {
  const text = DocumentApp.openById(docId).getBody().getText();
  const expectedValues = [
    metadata.submissionId,
    answers.protocolSignatory,
    answers.equipment[0].name,
    answers.faultyParts[0].name,
    answers.resolutionActions[0].name,
    answers.usedMaterials[0].name,
  ];

  expectedValues.forEach((value) => {
    assertProtocolTest_(
      text.indexOf(value) !== -1,
      `У створеному протоколі відсутнє тестове значення: ${value}`,
    );
  });

  const unresolved = text.match(/{{[^{}]+}}/g) || [];
  assertProtocolTest_(
    unresolved.length === 0,
    `У створеному протоколі залишилися незаповнені плейсхолдери: ${unresolved.join(", ")}`,
  );

  return {
    signatoryFound: true,
    equipmentTableFilled: true,
    faultyPartsTableFilled: true,
    operationsTableFilled: true,
    materialsTableFilled: true,
    unresolvedPlaceholders: [],
  };
}

function createProtocolTemplateTestAnswers_() {
  return {
    customerName: "[ТЕСТ] ТОВ «Епіцентр К»",
    address: "вул. Індустріальна, 7, Калинівка, Київська обл.",
    customerRepresentativeFullName: "Тестовий Представник Замовника",
    requestType: ["Технічний огляд"],
    requestDate: "2026-07-20",
    workMode: "Так",
    equipment: [
      {
        id: "TEST-EQUIPMENT-103",
        name: "Рамка зчитування штрихкодів 103",
      },
      {
        id: "TEST-EQUIPMENT-204",
        name: "Вертикальний конвеєр для ящиків",
      },
    ],
    failureDescription:
      "Періодична втрата зчитування штрихкодів під час проходження товару.",
    failureCause:
      "Пошкодження сигнального кабелю та зношення роз’єму підключення.",
    faultyParts: [
      {
        id: "TEST-PART-001",
        name: "Сигнальний кабель",
        quantity: 2,
        unit: "м",
      },
      {
        id: "TEST-PART-002",
        name: "Роз’єм підключення",
        quantity: 1,
        unit: "шт.",
      },
    ],
    workStartedAt: "2026-07-20",
    workFinishedAt: "2026-07-20",
    resolutionActions: [
      {
        id: "103",
        name: "Діагностика рамки зчитування штрихкодів",
        durationHours: 6,
        performerCount: 2,
        normativeHours: 6,
        source: "directory",
      },
      {
        id: "",
        name: "Перевірка та юстування кріплення рамки",
        durationHours: 2,
        performerCount: 2,
        normativeHours: null,
        source: "custom",
      },
    ],
    usedMaterials: [
      {
        id: "TEST-MATERIAL-001",
        name: "Кабель сигнальний екранований",
        quantity: 5,
        unit: "м",
      },
      {
        id: "TEST-MATERIAL-002",
        name: "Роз’єм RJ45",
        quantity: 4,
        unit: "шт.",
      },
      {
        id: "TEST-MATERIAL-003",
        name: "Комплект кріплення",
        quantity: 1,
        unit: "комплект",
      },
    ],
    protocolSignatory: "Тестовий Інженер 1",
    performer: ["Тестовий Інженер 1", "Тестовий Інженер 2"],
    travelTime: "3 год",
    serviceCompletionStatus: "Виконано повністю",
    equipmentFinalStatus: "Справне",
    customerClaims: "",
  };
}

function assertProtocolTest_(condition, message) {
  if (!condition) throw new Error(message);
}
