import nodemailer from "nodemailer";
import type { AppConfig } from "../../config/env.js";

export class MailConfigurationError extends Error {
  readonly statusCode = 503;
  readonly code = "MAIL_NOT_CONFIGURED";
}

export class MailDeliveryError extends Error {
  readonly code = "MAIL_DELIVERY_FAILED";
  constructor() { super("Password reset email could not be delivered"); }
}

export class AuthMailer {
  constructor(private readonly config: AppConfig) {}

  assertConfigured(): void {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = this.config;
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) throw new MailConfigurationError("Email service is not configured");
  }

  async verifyConnection(): Promise<void> {
    this.assertConfigured();
    const transport = this.createTransport();
    await transport.verify();
  }

  async sendPasswordReset(email: string, token: string): Promise<void> {
    this.assertConfigured();
    const SMTP_FROM = this.config.SMTP_FROM!;

    const transport = this.createTransport();
    const link = `${this.config.WEB_APP_URL.replace(/\/$/, "")}/?reset_token=${encodeURIComponent(token)}`;

    try {
      await transport.sendMail({
        from: SMTP_FROM,
        to: email,
        subject: "KAPELOU — відновлення пароля",
        text: `Щоб встановити новий пароль, відкрийте посилання протягом 30 хвилин:\n\n${link}\n\nЯкщо ви не надсилали запит, проігноруйте цей лист.`,
        html: `<p>Щоб встановити новий пароль, відкрийте посилання протягом 30 хвилин:</p><p><a href="${link}">Встановити новий пароль</a></p><p>Якщо ви не надсилали запит, проігноруйте цей лист.</p>`,
      });
    } catch {
      throw new MailDeliveryError();
    }
  }

  private createTransport() {
    return nodemailer.createTransport({
      host: this.config.SMTP_HOST!,
      port: this.config.SMTP_PORT!,
      secure: this.config.SMTP_SECURE,
      requireTLS: !this.config.SMTP_SECURE,
      auth: { user: this.config.SMTP_USER!, pass: this.config.SMTP_PASSWORD! },
    });
  }
}
