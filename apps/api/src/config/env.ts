import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().default("127.0.0.1"),
  PORT: z.string().default("3000"),
  SOCKET_PATH: z.string().min(1).optional(),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  WEB_ORIGIN: z.string().url().default("http://localhost:5173"),
  DATABASE_URL: z.string().url().optional(),
  WEB_APP_URL: z.string().url().default("http://localhost:5173"),
  SMTP_HOST: z.string().min(1).optional(),
  SMTP_PORT: z.coerce.number().int().min(1).max(65_535).optional(),
  SMTP_SECURE: z.preprocess(value => value === true || value === "true", z.boolean()).default(false),
  SMTP_USER: z.string().min(1).optional(),
  SMTP_PASSWORD: z.string().min(1).optional(),
  SMTP_FROM: z.string().min(1).optional(),
  WEB_DIST_PATH: z.string().min(1).optional(),
});

export type AppConfig = z.infer<typeof envSchema>;

export type ListenTarget =
  | { path: string }
  | { host: string; port: number };

export function readConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}

export function resolveListenTarget(config: AppConfig): ListenTarget {
  const socketPath = config.SOCKET_PATH ?? (isSocketPath(config.PORT) ? config.PORT : undefined);
  if (socketPath) return { path: socketPath };

  const port = Number(config.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error("PORT must be a valid TCP port or an absolute Unix socket path");
  }

  return { host: config.HOST, port };
}

function isSocketPath(value: string): boolean {
  return value.startsWith("/");
}
