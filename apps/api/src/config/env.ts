import "dotenv/config";

export interface DatabaseConfig {
  socketPath?: string;
  host: string;
  port: number;
  name: string;
  user: string;
  password: string;
  connectionLimit: number;
}

function positiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function databaseConfig(): DatabaseConfig {
  const socketPath = process.env.DB_SOCKET?.trim() || undefined;

  return {
    socketPath,
    host: socketPath ? "" : required("DB_HOST"),
    port: positiveInteger(process.env.DB_PORT, 3306),
    name: required("DB_NAME"),
    user: required("DB_USER"),
    password: required("DB_PASSWORD"),
    connectionLimit: positiveInteger(process.env.DB_CONNECTION_LIMIT, 5),
  };
}

export function listenTarget(): string | number {
  const value = process.env.PORT?.trim();
  if (value && !/^\d+$/.test(value)) {
    return value;
  }
  return positiveInteger(value, 3000);
}

export const environment = process.env.NODE_ENV || "development";
export const listenHost = process.env.HOST || "0.0.0.0";
