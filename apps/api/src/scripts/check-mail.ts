import { readConfig } from "../config/env.js";
import { AuthMailer } from "../modules/auth/mailer.js";

try {
  await new AuthMailer(readConfig()).verifyConnection();
  console.log("SMTP connection successful. No email was sent.");
} catch (error) {
  const code = typeof error === "object" && error && "code" in error && typeof error.code === "string" ? error.code : "SMTP_CONNECTION_FAILED";
  console.error(`SMTP connection failed (${code}). Check SMTP settings and mailbox credentials.`);
  process.exitCode = 1;
}
