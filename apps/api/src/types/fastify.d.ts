import type { AppConfig } from "../config/env.js";
import type { DatabaseConnection } from "../database/client.js";

declare module "fastify" {
  interface FastifyInstance {
    config: AppConfig;
    database: DatabaseConnection;
  }
}
