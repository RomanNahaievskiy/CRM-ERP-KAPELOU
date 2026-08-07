import type { FastifyPluginAsync } from "fastify";
import { AuthRepository } from "./auth.repository.js";
import { AuthService, sessionMaxAgeSeconds } from "./auth.service.js";
import { AuthMailer, MailDeliveryError } from "./mailer.js";

const SESSION_COOKIE = "kapelou_session";

export const authRoute: FastifyPluginAsync = async app => {
  const service = new AuthService(new AuthRepository(app.database), new AuthMailer(app.config));
  const cookieOptions = {
    path: "/",
    httpOnly: true,
    secure: app.config.NODE_ENV === "production",
    sameSite: "lax" as const,
  };

  app.post("/login", { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } }, async (request, reply) => {
    const { token, user } = await service.login(request.body, {
      userAgent: request.headers["user-agent"],
      ipAddress: request.ip,
    });
    return reply.setCookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: sessionMaxAgeSeconds }).send({ user });
  });

  app.get("/session", async request => ({ user: await service.currentUser(request.cookies[SESSION_COOKIE]) }));

  app.post("/logout", async (request, reply) => {
    await service.logout(request.cookies[SESSION_COOKIE]);
    return reply.clearCookie(SESSION_COOKIE, cookieOptions).status(204).send();
  });

  app.post("/password-reset/request", { config: { rateLimit: { max: 3, timeWindow: "1 hour" } } }, async (request, reply) => {
    try {
      await service.requestPasswordReset(request.body);
    } catch (error) {
      if (!(error instanceof MailDeliveryError)) throw error;
      app.log.error({ error }, "Password reset email delivery failed");
    }
    return reply.status(202).send({ message: "If the account exists, a password reset email has been sent" });
  });

  app.post("/password-reset/confirm", { config: { rateLimit: { max: 5, timeWindow: "15 minutes" } } }, async (request, reply) => {
    await service.confirmPasswordReset(request.body);
    return reply.status(204).send();
  });
};
