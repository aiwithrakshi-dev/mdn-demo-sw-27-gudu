/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import type { NextFunction, Request, Response } from "express";
import { and, eq, gt } from "drizzle-orm";
import {
  boxes,
  boxSessions,
  boxUsers,
  consoleSessions,
  consoleUsers,
} from "../../drizzle/schema";
import { CREDIT } from "../../shared/credits";
import { getDb } from "../db";
import { sha256Hex } from "../lib/crypto";

export const CONSOLE_COOKIE = "gd_console";
export const BOX_COOKIE_PREFIX = "gd_box_";

export function apiError(
  res: Response,
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>
) {
  return res.status(status).json({
    error: { code, message, ...(fields ? { fields } : {}) },
  });
}

export function builtByHeaderMiddleware(_req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Built-By", CREDIT.name);
  next();
}

export function getAuthCookieOptions(req: Request, maxAgeMs: number) {
  const host = req.headers.host || "";
  const isLocalPlainHttp =
    !req.secure &&
    req.headers["x-forwarded-proto"] !== "https" &&
    (host.startsWith("localhost") || host.startsWith("127.0.0.1"));

  return {
    httpOnly: true,
    secure: !isLocalPlainHttp,
    sameSite: (isLocalPlainHttp ? "lax" : "none") as "lax" | "none",
    maxAge: maxAgeMs,
    path: "/",
  };
}

export interface ConsoleAuthContext {
  user: typeof consoleUsers.$inferSelect;
  session: typeof consoleSessions.$inferSelect;
}

export async function resolveConsoleAuth(req: Request): Promise<ConsoleAuthContext | null> {
  const token = req.cookies?.[CONSOLE_COOKIE];
  if (!token || typeof token !== "string") return null;
  const db = await getDb();
  if (!db) return null;

  const tokenHash = sha256Hex(token);
  const now = new Date();
  const rows = await db
    .select()
    .from(consoleSessions)
    .where(and(eq(consoleSessions.tokenHash, tokenHash), gt(consoleSessions.expiresAt, now)))
    .limit(1);

  const session = rows[0];
  if (!session) return null;

  const users = await db
    .select()
    .from(consoleUsers)
    .where(eq(consoleUsers.id, session.userId))
    .limit(1);
  if (!users[0]) return null;

  return { user: users[0], session };
}

export function requireConsoleAuth(allowedRoles?: Array<typeof consoleUsers.$inferSelect["role"]>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const auth = await resolveConsoleAuth(req);
    if (!auth) {
      return apiError(res, 401, "UNAUTHENTICATED", "Sign in to the Gudu Fleet Console to continue.");
    }
    if (allowedRoles && !allowedRoles.includes(auth.user.role)) {
      return apiError(res, 403, "FORBIDDEN", "Your console role does not permit this action.");
    }
    (req as Request & { consoleAuth?: ConsoleAuthContext }).consoleAuth = auth;
    next();
  };
}

export function hasValidStepUp(stepUpUntil: Date | null): boolean {
  return Boolean(stepUpUntil && stepUpUntil.getTime() > Date.now());
}

export interface BoxAuthContext {
  box: typeof boxes.$inferSelect;
  user: typeof boxUsers.$inferSelect;
  session: typeof boxSessions.$inferSelect;
}

export async function resolveBoxBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(boxes).where(eq(boxes.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function resolveBoxAuth(req: Request, slug: string): Promise<BoxAuthContext | null> {
  const box = await resolveBoxBySlug(slug);
  if (!box) return null;
  const cookieName = `${BOX_COOKIE_PREFIX}${slug}`;
  const token = req.cookies?.[cookieName];
  if (!token || typeof token !== "string") return null;

  const db = await getDb();
  if (!db) return null;

  const tokenHash = sha256Hex(token);
  const now = new Date();
  const sessRows = await db
    .select()
    .from(boxSessions)
    .where(
      and(
        eq(boxSessions.boxId, box.id),
        eq(boxSessions.tokenHash, tokenHash),
        gt(boxSessions.expiresAt, now)
      )
    )
    .limit(1);

  const session = sessRows[0];
  if (!session) return null;

  const userRows = await db
    .select()
    .from(boxUsers)
    .where(and(eq(boxUsers.id, session.userId), eq(boxUsers.boxId, box.id)))
    .limit(1);
  if (!userRows[0]) return null;

  return { box, user: userRows[0], session };
}

export function requireBoxAuth(allowedRoles?: Array<typeof boxUsers.$inferSelect["role"]>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const slug = req.params.slug;
    const auth = await resolveBoxAuth(req, slug);
    if (!auth) {
      return apiError(res, 401, "UNAUTHENTICATED", "Sign in to this Gudu box to continue.");
    }
    if (allowedRoles && !allowedRoles.includes(auth.user.role)) {
      return apiError(res, 403, "FORBIDDEN", "Your role on this box does not permit this action.");
    }
    (req as Request & { boxAuth?: BoxAuthContext }).boxAuth = auth;
    next();
  };
}
