import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyError } from "fastify";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ZodError } from "zod";
import { readConfig, type AppConfig } from "./config/env.js";
import { createDatabase } from "./database/client.js";
import { healthRoute } from "./modules/health/health.route.js";
import { authRoute } from "./modules/auth/auth.route.js";

export async function buildApp(config: AppConfig = readConfig()) {
  const app = Fastify({
    logger: config.NODE_ENV === "test" ? false : { level: config.LOG_LEVEL },
    trustProxy: config.NODE_ENV === "production",
  });
  const database = createDatabase(config);

  app.decorate("config", config);
  app.decorate("database", database);

  await app.register(helmet);
  await app.register(cors, { origin: config.WEB_ORIGIN, credentials: true });
  await app.register(cookie);
  await app.register(rateLimit, { global: false });

  app.setErrorHandler((error: FastifyError, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({ error: "VALIDATION_ERROR", message: "Request validation failed", details: error.issues });
    }
    const statusCode = error.statusCode ?? 500;
    if (statusCode >= 500) app.log.error(error);
    return reply.status(statusCode).send({ error: error.code ?? "INTERNAL_ERROR", message: statusCode < 500 ? error.message : "Internal server error" });
  });

  app.get("/api", async () => ({ name: "KAPELOU API", version: "0.1.0" }));
  await app.register(healthRoute, { prefix: "/api" });
  await app.register(authRoute, { prefix: "/api/auth" });

  const webDistPath = config.WEB_DIST_PATH
    ? path.resolve(config.WEB_DIST_PATH)
    : path.resolve(fileURLToPath(new URL(".", import.meta.url)), "../../web/dist");
  const webIndexPath = path.join(webDistPath, "index.html");

  if (existsSync(webIndexPath)) {
    await app.register(fastifyStatic, { root: webDistPath, prefix: "/", wildcard: false });
    app.get("/*", async (request, reply) => {
      if (request.url.startsWith("/api/")) return reply.callNotFound();
      return reply.sendFile("index.html");
    });
  }

  app.addHook("onClose", async () => { await database.pool?.end(); });
  return app;
}
