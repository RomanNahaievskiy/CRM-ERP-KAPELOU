import type { CurrentUser } from "@kapelou/contracts";
import { and, eq, gt, isNull } from "drizzle-orm";
import type { DatabaseConnection } from "../../database/client.js";
import { passwordResetTokens, permissions, rolePermissions, roles, userRoles, users, userSessions, type User } from "./auth.schema.js";

export interface SessionContext {
  user: CurrentUser;
  sessionId: number;
}

export class AuthRepository {
  constructor(private readonly database: DatabaseConnection) {}

  async findUserByEmail(email: string): Promise<User | null> {
    const [user] = await this.db().select().from(users).where(eq(users.email, email)).limit(1);
    return user ?? null;
  }

  async createSession(input: { userId: number; tokenHash: string; expiresAt: Date; userAgent?: string; ipAddress?: string }): Promise<void> {
    await this.db().insert(userSessions).values({ ...input, lastSeenAt: new Date() });
    await this.db().update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, input.userId));
  }

  async revokeSession(tokenHash: string): Promise<void> {
    await this.db().update(userSessions).set({ revokedAt: new Date() }).where(and(eq(userSessions.tokenHash, tokenHash), isNull(userSessions.revokedAt)));
  }

  async createPasswordResetToken(userId: number, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.db().transaction(async tx => {
      await tx.update(passwordResetTokens).set({ usedAt: new Date() })
        .where(and(eq(passwordResetTokens.userId, userId), isNull(passwordResetTokens.usedAt)));
      await tx.insert(passwordResetTokens).values({ userId, tokenHash, expiresAt });
    });
  }

  async resetPassword(tokenHash: string, passwordHash: string): Promise<boolean> {
    return this.db().transaction(async tx => {
      const [token] = await tx.select({ id: passwordResetTokens.id, userId: passwordResetTokens.userId })
        .from(passwordResetTokens)
        .where(and(eq(passwordResetTokens.tokenHash, tokenHash), isNull(passwordResetTokens.usedAt), gt(passwordResetTokens.expiresAt, new Date())))
        .limit(1);
      if (!token) return false;

      const [result] = await tx.update(passwordResetTokens).set({ usedAt: new Date() })
        .where(and(eq(passwordResetTokens.id, token.id), isNull(passwordResetTokens.usedAt)));
      if (result.affectedRows !== 1) return false;

      await tx.update(users).set({ passwordHash }).where(eq(users.id, token.userId));
      await tx.update(userSessions).set({ revokedAt: new Date() })
        .where(and(eq(userSessions.userId, token.userId), isNull(userSessions.revokedAt)));
      return true;
    });
  }

  async findSession(tokenHash: string): Promise<SessionContext | null> {
    const [row] = await this.db().select({ sessionId: userSessions.id, user: users })
      .from(userSessions)
      .innerJoin(users, eq(userSessions.userId, users.id))
      .where(and(eq(userSessions.tokenHash, tokenHash), isNull(userSessions.revokedAt), gt(userSessions.expiresAt, new Date()), eq(users.status, "active")))
      .limit(1);
    if (!row) return null;

    const roleRows = await this.db().select({ code: roles.code })
      .from(userRoles).innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, row.user.id));
    const permissionRows = await this.db().selectDistinct({ code: permissions.code })
      .from(userRoles)
      .innerJoin(rolePermissions, eq(userRoles.roleId, rolePermissions.roleId))
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(userRoles.userId, row.user.id));

    return {
      sessionId: row.sessionId,
      user: {
        id: row.user.id,
        organizationId: row.user.organizationId,
        email: row.user.email,
        firstName: row.user.firstName,
        lastName: row.user.lastName,
        locale: row.user.locale,
        roles: roleRows.map(role => role.code),
        permissions: permissionRows.map(permission => permission.code),
      },
    };
  }

  private db() {
    if (!this.database.db) throw new Error("Database is not configured");
    return this.database.db;
  }
}
