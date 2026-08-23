import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { users } from "../drizzle/schema";
import { ACCOUNT_COOKIE_NAME } from "./accountSession";
import { getDb } from "./db";
import { appRouter } from "./routers";
import type { TrpcContext } from "./core/context";

type CookieCall = { name: string; value: string; options: Record<string, unknown> };
const createdEmails: string[] = [];

function createContext(cookie?: string): { ctx: TrpcContext; cookies: CookieCall[] } {
  const cookies: CookieCall[] = [];
  return {
    ctx: {
      user: null,
      req: { protocol: "https", headers: cookie ? { cookie } : {} } as TrpcContext["req"],
      res: {
        cookie: (name: string, value: string, options: Record<string, unknown>) => cookies.push({ name, value, options }),
        clearCookie: () => undefined,
      } as TrpcContext["res"],
    },
    cookies,
  };
}

afterAll(async () => {
  const db = await getDb();
  if (!db) return;
  for (const email of createdEmails) await db.delete(users).where(eq(users.email, email));
});

describe("accountAuth", () => {
  it("registers a new learner, creates a session, and directs them into their account", async () => {
    const email = `learner-${Date.now()}@example.com`;
    createdEmails.push(email);
    const { ctx, cookies } = createContext();
    const result = await appRouter.createCaller(ctx).accountAuth.register({ name: "Test learner", email, password: "SafePassword123!" });
    expect(result).toMatchObject({ destination: "/account", account: { email, role: "user" } });
    expect(cookies).toHaveLength(1);
    expect(cookies[0]?.name).toBe(ACCOUNT_COOKIE_NAME);
    const signedInContext = createContext(`${ACCOUNT_COOKIE_NAME}=${cookies[0]?.value}`);
    await expect(appRouter.createCaller(signedInContext.ctx).accountAuth.me()).resolves.toMatchObject({ email, role: "user" });
  });

  it("reports a missing account and an incorrect password without signing a learner in", async () => {
    const missing = createContext();
    await expect(appRouter.createCaller(missing.ctx).accountAuth.login({ email: "absent@example.com", password: "SafePassword123!" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    const email = `password-${Date.now()}@example.com`;
    createdEmails.push(email);
    await appRouter.createCaller(createContext().ctx).accountAuth.register({ name: "Password learner", email, password: "SafePassword123!" });
    await expect(appRouter.createCaller(createContext().ctx).accountAuth.login({ email, password: "WrongPassword123!" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("routes the configured administrator from the ordinary login form into the protected dashboard", async () => {
    expect(process.env.ADMIN_EMAIL).toBeTruthy();
    expect(process.env.ADMIN_PASSWORD).toBeTruthy();
    const { ctx, cookies } = createContext();
    const result = await appRouter.createCaller(ctx).accountAuth.login({ email: process.env.ADMIN_EMAIL!, password: process.env.ADMIN_PASSWORD! });
    expect(result).toMatchObject({ destination: "/admin", account: { email: process.env.ADMIN_EMAIL, role: "admin" } });
    const protectedContext = createContext(`${ACCOUNT_COOKIE_NAME}=${cookies[0]?.value}`);
    await expect(appRouter.createCaller(protectedContext.ctx).admin.security()).resolves.toEqual({ administrator: process.env.ADMIN_EMAIL });
  });
});
