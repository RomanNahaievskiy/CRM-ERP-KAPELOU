import { healthResponseSchema } from "@kapelou/contracts";
import type { FastifyPluginAsync } from "fastify";

export const healthRoute: FastifyPluginAsync = async app => {
  app.get("/health", async (_request, reply) => {
    const configured = Boolean(app.config.DATABASE_URL);
    let connected = false;

    if (app.database.pool) {
      try {
        await app.database.pool.query("SELECT 1");
        connected = true;
      } catch (error) {
        app.log.warn({ error }, "Database health check failed");
      }
    }

    const ok = !configured || connected;
    const response = {
      ok,
      service: "kapelou-api",
      database: { configured, connected },
      timestamp: new Date().toISOString(),
    };

    return reply.status(ok ? 200 : 503).send(healthResponseSchema.parse(response));
  });
};
