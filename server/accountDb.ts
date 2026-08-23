import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { users } from "../drizzle/schema";
import { getDb } from "./db";

export type ConventionalAccount = { id: number; email: string; name: string | null; role: "user" | "admin"; passwordHash: string | null };

function normalizeEmail(email: string) { return email.trim().toLowerCase(); }

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, encoded: string) {
  const [algorithm, salt, expected] = encoded.split("$");
  if (algorithm !== "scrypt" || !salt || !expected) return false;
  const derived = scryptSync(password, salt, 64).toString("hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  const derivedBuffer = Buffer.from(derived, "hex");
  return expectedBuffer.length === derivedBuffer.length && timingSafeEqual(expectedBuffer, derivedBuffer);
}

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("The account service is unavailable. Please try again shortly.");
  return db;
}

export async function getAccountByEmail(email: string): Promise<ConventionalAccount | undefined> {
  const db = await requireDb();
  const [account] = await db.select({ id: users.id, email: users.email, name: users.name, role: users.role, passwordHash: users.passwordHash }).from(users).where(eq(users.email, normalizeEmail(email))).limit(1);
  return account;
}

export async function ensureAdministratorAccount() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) throw new Error("Administrator credentials are unavailable.");
  const email = normalizeEmail(adminEmail);
  const db = await requireDb();
  const existing = await getAccountByEmail(email);
  const passwordHash = existing?.passwordHash && verifyPassword(adminPassword, existing.passwordHash) ? existing.passwordHash : hashPassword(adminPassword);
  if (existing) {
    await db.update(users).set({ role: "admin", passwordHash, authProvider: "password", loginMethod: "password", updatedAt: new Date() }).where(eq(users.id, existing.id));
    return { ...existing, email, role: "admin" as const, passwordHash };
  }
  const result = await db.insert(users).values({ email, name: "Tech&Tech Administrator", passwordHash, authProvider: "password", loginMethod: "password", role: "admin", lastSignedIn: new Date() });
  const id = Number(result[0].insertId);
  return { id, email, name: "Tech&Tech Administrator", role: "admin" as const, passwordHash };
}

export async function registerConventionalAccount(input: { name: string; email: string; password: string }) {
  const email = normalizeEmail(input.email);
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (email === adminEmail) return { ok: false as const, reason: "administrator_email" as const };
  const existing = await getAccountByEmail(email);
  if (existing) return { ok: false as const, reason: "email_exists" as const };
  const db = await requireDb();
  const passwordHash = hashPassword(input.password);
  const result = await db.insert(users).values({ email, name: input.name.trim(), passwordHash, authProvider: "password", loginMethod: "password", role: "user", lastSignedIn: new Date() });
  return { ok: true as const, account: { id: Number(result[0].insertId), email, name: input.name.trim(), role: "user" as const, passwordHash } };
}

export async function authenticateConventionalAccount(emailInput: string, password: string) {
  await ensureAdministratorAccount();
  const account = await getAccountByEmail(emailInput);
  if (!account) return { ok: false as const, reason: "account_missing" as const };
  if (!account.passwordHash || !verifyPassword(password, account.passwordHash)) return { ok: false as const, reason: "invalid_password" as const };
  const db = await requireDb();
  await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, account.id));
  return { ok: true as const, account };
}
