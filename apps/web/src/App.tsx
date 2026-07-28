import { useEffect, useState } from "react";
import type { HealthResponse } from "@kapelou/shared";
import { fetchHealth } from "./api/health";

type HealthState =
  | { status: "loading" }
  | { status: "online"; data: HealthResponse }
  | { status: "offline" };

const modules = [
  { code: "CL", title: "Клієнти", detail: "Компанії, контакти та локації" },
  { code: "CO", title: "Договори", detail: "Терміни, покриття та статуси" },
  { code: "SR", title: "Сервіс", detail: "Звернення, роботи та протоколи" },
];

export function App() {
  const [health, setHealth] = useState<HealthState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(controller.signal)
      .then((data) => setHealth({ status: "online", data }))
      .catch(() => setHealth({ status: "offline" }));
    return () => controller.abort();
  }, []);

  return (
    <main className="shell">
      <nav className="topbar" aria-label="Головна навігація">
        <a className="brand" href="/" aria-label="KAPELOU — головна">
          <span className="brandMark">K</span>
          <span>KAPELOU</span>
        </a>
        <div className={`health health--${health.status}`}>
          <span className="healthDot" />
          {health.status === "online"
            ? `Система онлайн · ${health.data.responseTimeMs} мс`
            : health.status === "loading"
              ? "Перевіряємо систему"
              : "Немає зв’язку з API"}
        </div>
      </nav>

      <section className="hero">
        <p className="eyebrow">CRM / ERP · сервісна платформа</p>
        <h1>Робота команди.<br />В одному ритмі.</h1>
        <p className="heroText">
          Клієнти, договори, локації та сервісні роботи — у спільному
          робочому просторі з прозорою історією.
        </p>
        <button className="primaryButton" type="button">
          Відкрити робочий простір
          <span aria-hidden="true">↗</span>
        </button>
      </section>

      <section className="moduleGrid" aria-label="Модулі системи">
        {modules.map((module, index) => (
          <article className="moduleCard" key={module.code}>
            <div className="moduleMeta">
              <span>{module.code}</span>
              <span>0{index + 1}</span>
            </div>
            <h2>{module.title}</h2>
            <p>{module.detail}</p>
            <span className="moduleArrow" aria-hidden="true">→</span>
          </article>
        ))}
      </section>
    </main>
  );
}
