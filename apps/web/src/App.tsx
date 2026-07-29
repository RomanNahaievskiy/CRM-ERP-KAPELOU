import { useEffect, useState } from "react";
import type { HealthResponse } from "@kapelou/shared";
import { fetchHealth } from "./api/health";
import { ProtocolWizard } from "./features/protocol-form/ProtocolWizard";

type HealthState =
  | { status: "loading" }
  | { status: "online"; data: HealthResponse }
  | { status: "offline" };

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
    <main className="appShell">
      <nav className="topbar" aria-label="Головна навігація">
        <a className="brand" href="/" aria-label="KAPELOU — головна">
          <span className="brandMark">K</span>
          <span>KAPELOU</span>
        </a>
        <div className="topbarContext">
          <span>Сервіс</span>
          <span className="contextDivider" />
          <strong>Новий протокол</strong>
        </div>
        <div className={`health health--${health.status}`}>
          <span className="healthDot" />
          {health.status === "online"
            ? `API онлайн · ${health.data.responseTimeMs} мс`
            : health.status === "loading"
              ? "Перевіряємо API"
              : "API недоступний"}
        </div>
      </nav>
      <ProtocolWizard />
    </main>
  );
}
