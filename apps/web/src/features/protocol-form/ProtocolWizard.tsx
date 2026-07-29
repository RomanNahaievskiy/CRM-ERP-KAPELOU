import { useMemo, useState } from "react";
import { FieldRenderer, isFieldVisible } from "./FieldRenderer";
import { protocolFields, protocolSteps } from "./form-config";
import { resolveEquipmentCoverages } from "./coverage";
import type {
  EquipmentCoverageValue,
  FormAnswers,
  FormValue,
} from "./form-types";

const initialAnswers: FormAnswers = {
  requestedAt: new Date().toISOString().slice(0, 10),
  workMode: "onsite",
  isBusinessTrip: "false",
  travelTimeMinutes: "0",
  employeeIds: [],
  equipment: [],
  equipmentCoverage: [],
  faultyParts: [],
  operations: [],
  usedMaterials: [],
};

export function ProtocolWizard() {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<FormAnswers>(initialAnswers);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isReviewed, setIsReviewed] = useState(false);
  const step = protocolSteps[stepIndex];

  const fields = useMemo(
    () =>
      step.fields
        .map((fieldId) => protocolFields.find(({ id }) => id === fieldId))
        .filter((field) => field && isFieldVisible(field, answers)),
    [step, answers],
  );

  const setAnswer = (fieldId: string, value: FormValue) => {
    setAnswers((current) => {
      const next = { ...current, [fieldId]: value };
      if (fieldId === "customerId") {
        next.locationId = "";
        next.authorizedPersonId = "";
        next.equipment = [];
      }
      if (fieldId === "locationId") {
        next.authorizedPersonId = "";
        next.equipment = [];
      }
      if (
        ["customerId", "locationId", "serviceTypeId", "requestedAt", "equipment"]
          .includes(fieldId)
      ) {
        next.equipmentCoverage = resolveEquipmentCoverages(next);
      }
      if (fieldId === "serviceTypeId") {
        if (value === "technical_support") {
          next.workMode = "remote";
          next.isBusinessTrip = "false";
          next.travelTimeMinutes = "0";
          next.faultyParts = [];
          next.usedMaterials = [];
        } else {
          next.workMode = "onsite";
        }
      }
      if (fieldId === "workStartedAt" && !current.workFinishedAt) {
        next.workFinishedAt = value;
      }
      if (fieldId === "workMode" && value === "remote") {
        next.isBusinessTrip = "false";
        next.travelTimeMinutes = "0";
      }
      if (fieldId === "employeeIds") {
        const ids = Array.isArray(value)
          ? value.filter((item): item is string => typeof item === "string")
          : [];
        if (!ids.includes(String(next.signatoryId || ""))) next.signatoryId = "";
      }
      return next;
    });
    setErrors((current) => ({
      ...current,
      [fieldId]: "",
      ...(fieldId === "workStartedAt" ? { workFinishedAt: "" } : {}),
    }));
  };

  const validateCurrentStep = () => {
    const nextErrors: Record<string, string> = {};
    fields.forEach((field) => {
      if (!field?.required) return;
      const value = answers[field.id];
      const empty = Array.isArray(value) ? value.length === 0 : !value;
      if (empty) nextErrors[field.id] = "Заповніть це поле.";
    });

    if (step.id === "work") {
      const started = String(answers.workStartedAt || "");
      const finished = String(answers.workFinishedAt || "");
      if (started && finished && new Date(finished) < new Date(started)) {
        nextErrors.workFinishedAt = "Завершення не може бути раніше початку.";
      }
    }

    if (step.id === "coverage") {
      const coverages = Array.isArray(answers.equipmentCoverage)
        ? answers.equipmentCoverage.filter(
            (item): item is EquipmentCoverageValue =>
              typeof item === "object"
              && item !== null
              && "calculatedCoverageType" in item,
          )
        : [];
      if (coverages.some(
        (item) =>
          item.coverageType !== item.calculatedCoverageType
          && !item.overrideReason?.trim(),
      )) {
        nextErrors.equipmentCoverage =
          "Вкажіть причину для кожної зміненої підстави.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goNext = () => {
    if (!validateCurrentStep()) return;
    if (stepIndex < protocolSteps.length - 1) {
      setStepIndex((current) => current + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setIsReviewed(true);
    }
  };

  if (isReviewed) {
    return (
      <section className="reviewComplete">
        <span className="reviewIcon">✓</span>
        <p className="wizardEyebrow">Чернетка готова</p>
        <h1>Протокол пройшов первинну перевірку.</h1>
        <p>
          Дані поки зберігаються лише у стані React. Наступним кроком підключимо
          створення звернення та протоколу через API.
        </p>
        <button type="button" onClick={() => setIsReviewed(false)}>
          Повернутися до форми
        </button>
      </section>
    );
  }

  return (
    <section className="wizardLayout">
      <aside className="wizardSidebar">
        <div>
          <p className="sidebarLabel">Новий документ</p>
          <h2>Сервісний протокол</h2>
        </div>
        <ol className="stepList">
          {protocolSteps.map((item, index) => (
            <li
              key={item.id}
              className={
                index === stepIndex
                  ? "isActive"
                  : index < stepIndex
                    ? "isComplete"
                    : ""
              }
            >
              <button type="button" onClick={() => setStepIndex(index)}>
                <span>{index < stepIndex ? "✓" : String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </div>
              </button>
            </li>
          ))}
        </ol>
        <div className="draftStatus">
          <span />
          Чернетка зберігається локально
        </div>
      </aside>

      <div className="wizardMain">
        <header className="wizardHeader">
          <div>
            <p className="wizardEyebrow">{step.eyebrow}</p>
            <h1>{step.title}</h1>
            <p>{step.description}</p>
          </div>
          <span className="stepCounter">
            {String(stepIndex + 1).padStart(2, "0")} /{" "}
            {String(protocolSteps.length).padStart(2, "0")}
          </span>
        </header>

        <div className="formFields">
          {fields.map((field) =>
            field ? (
              <FieldRenderer
                key={field.id}
                field={field}
                answers={answers}
                error={errors[field.id]}
                onChange={setAnswer}
              />
            ) : null,
          )}
        </div>

        <footer className="wizardActions">
          <button
            className="secondaryButton"
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((current) => Math.max(0, current - 1))}
          >
            ← Назад
          </button>
          <button className="primaryButton" type="button" onClick={goNext}>
            {stepIndex === protocolSteps.length - 1
              ? "Перевірити протокол"
              : "Продовжити"}
            <span aria-hidden="true">→</span>
          </button>
        </footer>
      </div>
    </section>
  );
}
