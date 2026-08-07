import { readConfig } from "../config/env.js";
import { createDatabase } from "../database/client.js";

const config = readConfig();
if (!config.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured in apps/api/.env");
}

const database = createDatabase(config);

try {
  await database.pool!.query("SELECT 1");
  console.log("MySQL connection successful.");
} catch (error) {
  const code = typeof error === "object" && error && "code" in error && typeof error.code === "string"
    ? error.code
    : "UNKNOWN_ERROR";
  console.error(`MySQL connection failed (${code}). Check access, credentials, and DATABASE_URL.`);
  process.exitCode = 1;
} finally {
  await database.pool?.end();
}
