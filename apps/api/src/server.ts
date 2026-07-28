import type { AddressInfo } from "node:net";
import { createApp } from "./app";
import { environment, listenHost, listenTarget } from "./config/env";
import { closeDatabase } from "./database/pool";

const app = createApp();
const target = listenTarget();
const server =
  typeof target === "number"
    ? app.listen(target, listenHost, onListening)
    : app.listen(target, onListening);

let shuttingDown = false;

function onListening(): void {
  const address = server.address();
  const location =
    typeof address === "string"
      ? address
      : `${(address as AddressInfo).address}:${(address as AddressInfo).port}`;
  console.log(`KAPELOU API (${environment}) listening on ${location}`);
}

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  console.log(`Received ${signal}; shutting down.`);

  server.close(async (serverError) => {
    try {
      await closeDatabase();
    } catch (databaseError) {
      console.error("Failed to close database pool.", databaseError);
    }
    if (serverError) {
      console.error("Failed to close HTTP server.", serverError);
      process.exitCode = 1;
    }
  });

  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
