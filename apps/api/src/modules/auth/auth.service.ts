import { createHash, randomBytes } from "node:crypto";
import { confirmPasswordResetSchema, loginSchema, requestPasswordResetSchema, type CurrentUser } from "@kapelou/contracts";
import { AuthRepository } from "./auth.repository.js";
import { hashPassword, verifyPassword } from "./password.js";
import { AuthMailer } from "./mailer.js";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export class AuthenticationError extends Error {
  readonly statusCode = 401;
  readonly code = "AUTHENTICATION_REQUIRED";
  constructor(message = "Authentication required") { super(message); }
}

export class InvalidCredentialsError extends Error {
  readonly statusCode = 401;
  readonly code = "INVALID_CREDENTIALS";
  constructor() { super("Invalid email or password"); }
}

export class InvalidResetTokenError extends Error {
  readonly statusCode = 400;
  readonly code = "INVALID_RESET_TOKEN";
  constructor() { super("Password reset token is invalid or expired"); }
}

export class AuthService {
  constructor(private readonly repository: AuthRepository, private readonly mailer?: AuthMailer) {}

  async login(input: unknown, metadata: { userAgent?: string; ipAddress?: string }): Promise<{ token: string; user: CurrentUser }> {
    const credentials = loginSchema.parse(input);
    const account = await this.repository.findUserByEmail(credentials.email);
    if (!account || account.status !== "active" || !(await verifyPassword(credentials.password, account.passwordHash))) throw new InvalidCredentialsError();

    const token = randomBytes(32).toString("base64url");
    await this.repository.createSession({ userId: account.id, tokenHash: hashSessionToken(token), expiresAt: new Date(Date.now() + SESSION_TTL_MS), ...metadata });
    const session = await this.repository.findSession(hashSessionToken(token));
    if (!session) throw new AuthenticationError("Session could not be created");
    return { token, user: session.user };
  }

  async currentUser(token: string | undefined): Promise<CurrentUser> {
    if (!token) throw new AuthenticationError("Authentication required");
    const session = await this.repository.findSession(hashSessionToken(token));
    if (!session) throw new AuthenticationError("Session is invalid or expired");
    return session.user;
  }

  async logout(token: string | undefined): Promise<void> {
    if (token) await this.repository.revokeSession(hashSessionToken(token));
  }

  async requestPasswordReset(input: unknown): Promise<void> {
    const { email } = requestPasswordResetSchema.parse(input);
    if (!this.mailer) throw new Error("Auth mailer is not configured");
    this.mailer.assertConfigured();
    const account = await this.repository.findUserByEmail(email);
    if (!account || account.status !== "active") return;

    const token = randomBytes(32).toString("base64url");
    await this.repository.createPasswordResetToken(account.id, hashSessionToken(token), new Date(Date.now() + 30 * 60 * 1000));
    await this.mailer.sendPasswordReset(account.email, token);
  }

  async confirmPasswordReset(input: unknown): Promise<void> {
    const { token, password } = confirmPasswordResetSchema.parse(input);
    const updated = await this.repository.resetPassword(hashSessionToken(token), await hashPassword(password));
    if (!updated) throw new InvalidResetTokenError();
  }
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const sessionMaxAgeSeconds = SESSION_TTL_MS / 1000;
