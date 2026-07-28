import "dotenv/config";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { databaseConfig } from "../config/env";

interface TableRow extends RowDataPacket {
  tableName: string;
}

interface CountRow extends RowDataPacket {
  count: number;
}

interface MigrationRow extends RowDataPacket {
  filename: string;
}

async function inspectSchema(): Promise<void> {
  const config = databaseConfig();
  const connection = await mysql.createConnection({
    ...(config.socketPath
      ? { socketPath: config.socketPath }
      : { host: config.host, port: config.port }),
    database: config.name,
    user: config.user,
    password: config.password,
    connectTimeout: 5_000,
  });

  try {
    const [tables] = await connection.query<TableRow[]>(
      `SELECT TABLE_NAME AS tableName
       FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = DATABASE()
       ORDER BY TABLE_NAME`,
    );
    const [foreignKeys] = await connection.query<CountRow[]>(
      `SELECT COUNT(*) AS count
       FROM information_schema.REFERENTIAL_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE()`,
    );
    const migrationTableExists = tables.some(
      ({ tableName }) => tableName === "schema_migrations",
    );
    const migrations = migrationTableExists
      ? (
          await connection.query<MigrationRow[]>(
            "SELECT filename FROM schema_migrations ORDER BY filename",
          )
        )[0].map(({ filename }) => filename)
      : [];

    console.log(
      JSON.stringify(
        {
          database: config.name,
          tableCount: tables.length,
          foreignKeyCount: Number(foreignKeys[0]?.count || 0),
          migrations,
          tables: tables.map(({ tableName }) => tableName),
        },
        null,
        2,
      ),
    );
  } finally {
    await connection.end();
  }
}

void inspectSchema().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error("Schema inspection failed:", message);
  process.exitCode = 1;
});
