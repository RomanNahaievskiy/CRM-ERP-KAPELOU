import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { databaseConfig } from "../config/env";

interface MigrationRow extends RowDataPacket {
  filename: string;
}

async function migrate(): Promise<void> {
  const config = databaseConfig();
  const connection = await mysql.createConnection({
    ...(config.socketPath
      ? { socketPath: config.socketPath }
      : { host: config.host, port: config.port }),
    database: config.name,
    user: config.user,
    password: config.password,
    charset: "utf8mb4",
    timezone: "Z",
    connectTimeout: 5_000,
    multipleStatements: true,
  });

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename VARCHAR(255) NOT NULL,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (filename)
      ) ENGINE=InnoDB
        DEFAULT CHARSET=utf8mb4
        COLLATE=utf8mb4_unicode_ci
    `);

    const migrationsDirectory = path.resolve(process.cwd(), "migrations");
    const filenames = (await fs.readdir(migrationsDirectory))
      .filter((filename) => /^\d+_.+\.sql$/.test(filename))
      .sort();
    const [rows] = await connection.query<MigrationRow[]>(
      "SELECT filename FROM schema_migrations",
    );
    const applied = new Set(rows.map(({ filename }) => filename));

    for (const filename of filenames) {
      if (applied.has(filename)) {
        console.log(`Skip ${filename} (already applied)`);
        continue;
      }

      console.log(`Apply ${filename}`);
      const sql = await fs.readFile(
        path.join(migrationsDirectory, filename),
        "utf8",
      );
      await connection.query(sql);
      await connection.execute(
        "INSERT INTO schema_migrations (filename) VALUES (?)",
        [filename],
      );
      console.log(`Applied ${filename}`);
    }

    console.log("Database migrations are up to date.");
  } finally {
    await connection.end();
  }
}

void migrate().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error("Migration failed:", message);
  process.exitCode = 1;
});
