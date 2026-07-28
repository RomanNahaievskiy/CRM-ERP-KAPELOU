import mysql, { type Pool, type PoolOptions } from "mysql2/promise";
import { databaseConfig } from "../config/env";

let pool: Pool | undefined;

export function databasePool(): Pool {
  if (pool) {
    return pool;
  }

  const config = databaseConfig();
  const target: Pick<PoolOptions, "socketPath" | "host" | "port"> =
    config.socketPath
      ? { socketPath: config.socketPath }
      : { host: config.host, port: config.port };

  pool = mysql.createPool({
    ...target,
    database: config.name,
    user: config.user,
    password: config.password,
    waitForConnections: true,
    connectionLimit: config.connectionLimit,
    queueLimit: 0,
    connectTimeout: 5_000,
    charset: "utf8mb4",
    timezone: "Z",
  });

  return pool;
}

export async function closeDatabase(): Promise<void> {
  if (!pool) {
    return;
  }

  const currentPool = pool;
  pool = undefined;
  await currentPool.end();
}
