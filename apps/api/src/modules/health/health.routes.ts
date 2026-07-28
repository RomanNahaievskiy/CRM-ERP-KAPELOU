import { Router } from "express";
import { databaseHealth } from "./health.service";

export const healthRouter = Router();

healthRouter.get("/", async (_request, response) => {
  const startedAt = Date.now();

  try {
    const database = await databaseHealth();
    response.status(200).json({
      ok: true,
      service: "kapelou-api",
      database,
      responseTimeMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database health check failed.", error);
    response.status(503).json({
      ok: false,
      service: "kapelou-api",
      database: { connected: false },
      responseTimeMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  }
});
