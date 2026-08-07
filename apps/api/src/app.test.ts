import { describe, expect, it } from "vitest";
import { buildApp } from "./app.js";
import { readConfig } from "./config/env.js";

describe("API", () => {
  it("reports its health without a database connection", async () => {
    const app = await buildApp(readConfig({ NODE_ENV: "test" }));
    const response = await app.inject({ method: "GET", url: "/api/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      ok: true,
      service: "kapelou-api",
      database: { configured: false, connected: false },
    });
    await app.close();
  });

  it("protects the current session endpoint", async () => {
    const app = await buildApp(readConfig({ NODE_ENV: "test" }));
    const response = await app.inject({ method: "GET", url: "/api/auth/session" });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ error: "AUTHENTICATION_REQUIRED" });
    await app.close();
  });

  it("allows an idempotent logout without a request body", async () => {
    const app = await buildApp(readConfig({ NODE_ENV: "test" }));
    const response = await app.inject({ method: "POST", url: "/api/auth/logout" });

    expect(response.statusCode).toBe(204);
    await app.close();
  });
});
