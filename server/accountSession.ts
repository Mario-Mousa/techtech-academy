import { parse } from "cookie";
import { jwtVerify, SignJWT } from "jose";
import type { TrpcContext } from "./core/context";
import { getSessionCookieOptions } from "./core/cookies";

export const ACCOUNT_COOKIE_NAME = "techtech_account";
const ACCOUNT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type AccountSession = { id: number; email: string; name: string | null; role: "user" | "admin" };

function signingKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("The account session signing key is unavailable.");
  return new TextEncoder().encode(secret);
}

export async function createAccountSession(account: AccountSession) {
  return new SignJWT({ scope: "techtech:account", ...account })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(signingKey());
}

export async function getAccountSession(ctx: Pick<TrpcContext, "req">): Promise<AccountSession | null> {
  const token = parse(ctx.req.headers.cookie ?? "")[ACCOUNT_COOKIE_NAME];
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, signingKey());
    if (payload.scope !== "techtech:account" || typeof payload.id !== "number" || typeof payload.email !== "string" || (payload.role !== "user" && payload.role !== "admin")) return null;
    return { id: payload.id, email: payload.email, name: typeof payload.name === "string" ? payload.name : null, role: payload.role };
  } catch {
    return null;
  }
}

export function setAccountSessionCookie(ctx: Pick<TrpcContext, "req" | "res">, token: string) {
  const cookieOptions = getSessionCookieOptions(ctx.req);
  ctx.res.cookie(ACCOUNT_COOKIE_NAME, token, { ...cookieOptions, maxAge: ACCOUNT_SESSION_TTL_MS });
}

export function clearAccountSessionCookie(ctx: Pick<TrpcContext, "req" | "res">) {
  const cookieOptions = getSessionCookieOptions(ctx.req);
  ctx.res.clearCookie(ACCOUNT_COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
}
