import express from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { errorHandler, notFound } from "./middleware/errors";
import { healthRouter } from "./modules/health/health.routes";

export function createApp() {
  const app = express();
  const webDistPath = resolveWebDistPath();
  const webIndexPath = path.join(webDistPath, "index.html");
  const hasWebBuild = existsSync(webIndexPath);

  app.disable("x-powered-by");
  app.use(express.json({ limit: "256kb" }));

  app.get("/api", (_request, response) => {
    response.json({
      name: "KAPELOU API",
      status: "running",
      health: "/api/health",
    });
  });

  app.use("/api/health", healthRouter);
  app.use("/health", healthRouter);

  if (hasWebBuild) {
    app.use(express.static(webDistPath, { index: false }));
    app.get(/^(?!\/api(?:\/|$)).*/, (request, response, next) => {
      if (!request.accepts("html")) {
        next();
        return;
      }
      response.sendFile(webIndexPath);
    });
  } else {
    app.get("/", (_request, response) => {
      response.json({
        name: "KAPELOU API",
        status: "running",
        health: "/api/health",
        web: "not_built",
      });
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

function resolveWebDistPath(): string {
  const configuredPath = process.env.WEB_DIST_PATH?.trim();
  return configuredPath
    ? path.resolve(configuredPath)
    : path.resolve(__dirname, "../../web/dist");
}
