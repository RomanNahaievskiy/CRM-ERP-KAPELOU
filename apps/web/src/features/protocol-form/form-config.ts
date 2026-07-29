import {
  authorizedPeople,
  customers,
  employees,
  equipment,
  locations,
  materials,
  operations,
  serviceTypes,
} from "./mock-data";
import type { FormAnswers, FormField, FormStep } from "./form-types";

const selected = (answers: FormAnswers, id: string) =>
  typeof answers[id] === "string" ? answers[id] : "";

export const protocolFields: FormField[] = [
  {
    id: "customerId",
    label: "Замовник",
    type: "select",
    required: true,
    placeholder: "Оберіть клієнта",
    options: customers,
  },
  {
    id: "locationId",
    label: "Локація",
    type: "select",
    required: true,
    placeholder: "Оберіть адресу об’єкта",
    autoSelectSingle: true,
    options: (answers) =>
      locations.filter(
        ({ parentId }) => parentId === selected(answers, "customerId"),
      ),
  },
  {
    id: "authorizedPersonId",
    label: "Уповноважена особа замовника",
    type: "select",
    required: true,
    placeholder: "Оберіть контакт",
    autoSelectSingle: true,
    options: (answers) => [
      ...authorizedPeople.filter(
        ({ parentId }) => parentId === selected(answers, "locationId"),
      ),
      { value: "custom", label: "+ Ввести нову особу" },
    ],
  },
  {
    id: "authorizedPersonCustom",
    label: "ПІБ нової уповноваженої особи",
    type: "textarea",
    required: true,
    placeholder: "Прізвище, ім’я та посада",
    visibleWhen: { field: "authorizedPersonId", equals: "custom" },
  },
  {
    id: "requestedAt",
    label: "Дата звернення",
    type: "date",
    required: true,
  },
  {
    id: "serviceTypeId",
    label: "Тип послуги",
    type: "radio",
    required: true,
    options: serviceTypes,
  },
  {
    id: "equipmentCoverage",
    label: "Підстава виконання",
    type: "coverage",
    help: "Визначено автоматично за обладнанням, типом послуги та датою звернення.",
  },
  {
    id: "workMode",
    label: "Формат виконання",
    type: "radio",
    required: true,
    hiddenWhen: { field: "serviceTypeId", equals: "technical_support" },
    options: [
      { value: "onsite", label: "Фізичний виїзд" },
      { value: "remote", label: "Віддалено" },
    ],
  },
  {
    id: "isBusinessTrip",
    label: "Відрядження",
    type: "radio",
    required: true,
    visibleWhen: { field: "workMode", equals: "onsite" },
    options: [
      { value: "true", label: "Так" },
      { value: "false", label: "Ні" },
    ],
  },
  {
    id: "travelTimeMinutes",
    label: "Час у дорозі",
    type: "duration",
    visibleWhen: { field: "workMode", equals: "onsite" },
    help: "Загальний час у дорозі в обидва боки.",
  },
  {
    id: "equipment",
    label: "Обладнання, з яким проводились роботи",
    type: "catalog",
    catalogKind: "equipment",
    options: (answers) =>
      equipment.filter(
        ({ parentId }) => parentId === selected(answers, "locationId"),
      ),
  },
  {
    id: "reportedIssue",
    label: "Опис проблеми зі слів замовника",
    type: "textarea",
    placeholder: "Що саме повідомив замовник?",
  },
  {
    id: "failureDescription",
    label: "Виявлені несправності",
    type: "textarea",
    placeholder: "Опишіть результати огляду",
  },
  {
    id: "failureCause",
    label: "Причина несправності",
    type: "textarea",
    visibleWhen: { field: "failureDescription", notEmpty: true },
  },
  {
    id: "faultyParts",
    label: "Несправні деталі та вузли",
    type: "catalog",
    catalogKind: "parts",
    options: materials,
    visibleWhen: { field: "failureDescription", notEmpty: true },
    hiddenWhen: { field: "serviceTypeId", equals: "technical_support" },
  },
  {
    id: "workStartedAt",
    label: "Початок робіт",
    type: "date",
    required: true,
  },
  {
    id: "workFinishedAt",
    label: "Завершення робіт",
    type: "date",
    required: true,
  },
  {
    id: "operations",
    label: "Надані послуги та виконані роботи",
    type: "catalog",
    required: true,
    catalogKind: "operations",
    allowCustomCatalogValue: true,
    options: operations,
  },
  {
    id: "usedMaterials",
    label: "Використані матеріали та запчастини",
    type: "catalog",
    catalogKind: "materials",
    options: materials,
    hiddenWhen: { field: "serviceTypeId", equals: "technical_support" },
  },
  {
    id: "employeeIds",
    label: "Виконавці",
    type: "checkbox",
    required: true,
    options: employees,
  },
  {
    id: "signatoryId",
    label: "Підписант протоколу",
    type: "select",
    required: true,
    placeholder: "Оберіть підписанта",
    autoSelectSingle: true,
    options: (answers) => {
      const ids = Array.isArray(answers.employeeIds)
        ? answers.employeeIds.filter(
            (item): item is string => typeof item === "string",
          )
        : [];
      return employees.filter(({ value }) => ids.includes(value));
    },
    help: "Підписанта можна вибрати лише серед виконавців.",
  },
  {
    id: "completionStatus",
    label: "Обсяг виконання робіт",
    type: "radio",
    required: true,
    options: [
      { value: "completed", label: "Виконано повністю" },
      { value: "partially_completed", label: "Виконано частково" },
      { value: "not_completed", label: "Не виконано" },
    ],
  },
  {
    id: "equipmentState",
    label: "Стан обладнання після робіт",
    type: "select",
    required: true,
    placeholder: "Оберіть результат",
    options: [
      { value: "operational", label: "Справне" },
      { value: "partially_operational", label: "Частково справне" },
      { value: "faulty", label: "Несправне" },
      { value: "needs_diagnostics", label: "Потребує додаткової діагностики" },
      { value: "needs_repair", label: "Потребує ремонту" },
      { value: "needs_replacement", label: "Потребує заміни" },
      { value: "beyond_repair", label: "Не підлягає ремонту" },
    ],
  },
  {
    id: "customerNotes",
    label: "Претензії та зауваження замовника",
    type: "textarea",
    placeholder: "Залиште порожнім, якщо зауважень немає",
  },
];

export const protocolSteps: FormStep[] = [
  {
    id: "request",
    eyebrow: "Крок 01",
    title: "Клієнт і звернення",
    description: "Контекст звернення, об’єкт і відповідальна особа.",
    fields: [
      "customerId",
      "locationId",
      "authorizedPersonId",
      "authorizedPersonCustom",
      "requestedAt",
      "serviceTypeId",
    ],
  },
  {
    id: "inspection",
    eyebrow: "Крок 02",
    title: "Обладнання й огляд",
    description: "Обладнання, заявлена проблема та результати діагностики.",
    fields: [
      "equipment",
      "reportedIssue",
      "failureDescription",
      "failureCause",
      "faultyParts",
    ],
  },
  {
    id: "coverage",
    eyebrow: "Крок 03",
    title: "Покриття та виїзд",
    description: "Автоматична підстава, договір і формат виконання робіт.",
    fields: [
      "equipmentCoverage",
      "workMode",
      "isBusinessTrip",
      "travelTimeMinutes",
    ],
  },
  {
    id: "work",
    eyebrow: "Крок 04",
    title: "Виконані роботи",
    description: "Тривалість, операції та використані матеріали.",
    fields: ["workStartedAt", "workFinishedAt", "operations", "usedMaterials"],
  },
  {
    id: "team",
    eyebrow: "Крок 05",
    title: "Команда",
    description: "Оберіть виконавців і відповідального підписанта.",
    fields: ["employeeIds", "signatoryId"],
  },
  {
    id: "result",
    eyebrow: "Крок 06",
    title: "Результат",
    description: "Фінальний стан обладнання та зауваження замовника.",
    fields: ["completionStatus", "equipmentState", "customerNotes"],
  },
];
