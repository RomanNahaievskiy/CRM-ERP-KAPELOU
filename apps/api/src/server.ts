import { buildApp } from "./app.js";
import { readConfig, resolveListenTarget } from "./config/env.js";

const config = readConfig();
const app = await buildApp(config);
const listenTarget = resolveListenTarget(config);

const shutdown = async (signal: string) => {
  app.log.info({ signal }, "Shutting down");
  await app.close();
  process.exit(0);
};

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

try {
  await app.listen(listenTarget);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
