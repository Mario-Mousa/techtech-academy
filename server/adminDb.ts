import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { catalogItems, learningAccess, orderItems, orders, users } from "../drizzle/schema";
import { getDb } from "./db";

export type ManagedCourseInput = {
  title: string;
  slug: string;
  category: string;
  description: string;
  duration: string;
  lessonCount: number;
  accent: string;
  price: number;
  originalPrice?: number | null;
  catalogPriority: number;
  isActive: "yes" | "no";
};

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("The administrator data service is unavailable. Please try again shortly.");
  return db;
}

export async function getAdminOverview() {
  const db = await requireDb();
  const [[usersResult], [subscribersResult], [ordersResult], [revenueResult], [coursesResult]] = await Promise.all([
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(learningAccess).where(eq(learningAccess.status, "active")),
    db.select({ value: count() }).from(orders),
    db.select({ value: sql<number>`coalesce(sum(${orders.total}), 0)` }).from(orders).where(eq(orders.status, "paid")),
    db.select({ value: count() }).from(catalogItems).where(and(eq(catalogItems.kind, "course"), eq(catalogItems.isActive, "yes"))),
  ]);
  return {
    userCount: usersResult?.value ?? 0,
    subscriberCount: subscribersResult?.value ?? 0,
    orderCount: ordersResult?.value ?? 0,
    paidRevenue: Number(revenueResult?.value ?? 0),
    activeCourseCount: coursesResult?.value ?? 0,
  };
}

export async function listAdminUsers() {
  const db = await requireDb();
  return db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    role: users.role,
    createdAt: users.createdAt,
    lastSignedIn: users.lastSignedIn,
  }).from(users).orderBy(desc(users.lastSignedIn)).limit(100);
}

export async function listAdminOrders() {
  const db = await requireDb();
  return db.select({
    id: orders.id,
    total: orders.total,
    status: orders.status,
    createdAt: orders.createdAt,
    userName: users.name,
    userEmail: users.email,
  }).from(orders).leftJoin(users, eq(orders.userId, users.id)).orderBy(desc(orders.createdAt)).limit(100);
}

export async function listManagedCourses() {
  const db = await requireDb();
  return db.select().from(catalogItems).where(eq(catalogItems.kind, "course")).orderBy(asc(catalogItems.catalogPriority), desc(catalogItems.updatedAt));
}

export async function createManagedCourse(input: ManagedCourseInput) {
  const db = await requireDb();
  const id = `course-${nanoid(10)}`;
  await db.insert(catalogItems).values({ id, kind: "course", ...input, originalPrice: input.originalPrice ?? null });
  return { id };
}

export async function updateManagedCourse(id: string, input: ManagedCourseInput) {
  const db = await requireDb();
  await db.update(catalogItems).set({ ...input, originalPrice: input.originalPrice ?? null, updatedAt: new Date() }).where(and(eq(catalogItems.id, id), eq(catalogItems.kind, "course")));
  return { success: true } as const;
}

export async function archiveManagedCourse(id: string) {
  const db = await requireDb();
  await db.update(catalogItems).set({ isActive: "no", updatedAt: new Date() }).where(and(eq(catalogItems.id, id), eq(catalogItems.kind, "course")));
  return { success: true } as const;
}

export async function deleteManagedCourse(id: string) {
  const db = await requireDb();
  const [[orderReferences], [accessReferences]] = await Promise.all([
    db.select({ value: count() }).from(orderItems).where(eq(orderItems.catalogItemId, id)),
    db.select({ value: count() }).from(learningAccess).where(eq(learningAccess.catalogItemId, id)),
  ]);
  if ((orderReferences?.value ?? 0) > 0 || (accessReferences?.value ?? 0) > 0) {
    return { deleted: false, reason: "This course has historical order or learning-access records and must be archived instead." } as const;
  }
  await db.delete(catalogItems).where(and(eq(catalogItems.id, id), eq(catalogItems.kind, "course")));
  return { deleted: true } as const;
}

export async function listLearningAccess() {
  const db = await requireDb();
  return db.select({
    id: learningAccess.id,
    status: learningAccess.status,
    grantedAt: learningAccess.grantedAt,
    catalogItemId: learningAccess.catalogItemId,
    learnerName: users.name,
    learnerEmail: users.email,
  }).from(learningAccess).leftJoin(users, eq(learningAccess.userId, users.id)).orderBy(desc(learningAccess.grantedAt)).limit(100);
}

export async function getOrderLineCount() {
  const db = await requireDb();
  const [result] = await db.select({ value: count() }).from(orderItems);
  return result?.value ?? 0;
}
