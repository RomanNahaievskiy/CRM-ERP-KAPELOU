import type { RowDataPacket } from "mysql2";
import { databasePool } from "../../database/pool";

interface HealthRow extends RowDataPacket {
  databaseName: string;
  serverVersion: string;
}

export interface DatabaseHealth {
  connected: true;
  name: string;
  version: string;
}

export async function databaseHealth(): Promise<DatabaseHealth> {
  const [rows] = await databasePool().query<HealthRow[]>(
    `SELECT
       DATABASE() AS databaseName,
       VERSION() AS serverVersion`,
  );

  const database = rows[0];
  if (!database) {
    throw new Error("Database health query returned no rows.");
  }

  return {
    connected: true,
    name: database.databaseName,
    version: database.serverVersion,
  };
}
