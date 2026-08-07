import "dotenv/config";
import { defineConfig } from "drizzle-kit";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required for database commands");
}

export default defineConfig({
  dialect: "mysql",
  schema: "./src/modules/**/*.schema.ts",
  out: "../../database/migrations",
  dbCredentials: { url: process.env.DATABASE_URL },
  strict: true,
  verbose: true,
});
