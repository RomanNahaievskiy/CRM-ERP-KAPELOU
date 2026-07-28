import express from "express";
import { errorHandler, notFound } from "./middleware/errors";
import { healthRouter } from "./modules/health/health.routes";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "256kb" }));

  app.get("/", (_request, response) => {
    response.json({
      name: "KAPELOU API",
      status: "running",
      health: "/api/health",
    });
  });

  app.use("/api/health", healthRouter);
  app.use("/health", healthRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
