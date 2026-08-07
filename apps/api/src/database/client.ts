import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import mysql, { type Pool } from "mysql2/promise";
import type { AppConfig } from "../config/env.js";
import * as schema from "./schema.js";

export interface DatabaseConnection {
  db: MySql2Database<typeof schema> | null;
  pool: Pool | null;
}

export function createDatabase(config: AppConfig): DatabaseConnection {
  if (!config.DATABASE_URL) return { db: null, pool: null };

  const pool = mysql.createPool({
    uri: config.DATABASE_URL,
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0,
    enableKeepAlive: true,
    charset: "utf8mb4",
  });

  return { db: drizzle(pool, { schema, mode: "default" }), pool };
}
