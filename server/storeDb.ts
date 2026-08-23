import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { catalogItems, contactEnquiries, learningAccess, orderItems, orders, purchaseReservations } from "../drizzle/schema";
import { getDb } from "./db";
import { storeCatalogSeed } from "./storeCatalog";

type ValidatedOrderLine = {
  catalogItemId: string;
  productType: "course" | "diploma";
  title: string;
  unitPrice: number;
  quantity: number;
};

export class DuplicatePurchaseError extends Error {
  constructor(public readonly catalogItemIds: string[]) {
    super("One or more selected items already belong to this learner.");
    this.name = "DuplicatePurchaseError";
  }
}

function isDuplicateKeyError(error: unknown) {
  let current = error;
  while (typeof current === "object" && current !== null) {
    if ("code" in current && (current as { code?: string }).code === "ER_DUP_ENTRY") return true;
    current = "cause" in current ? (current as { cause?: unknown }).cause : undefined;
  }
  return false;
}

export async function listActiveCatalogItems() {
  const db = await getDb();
  if (!db) throw new Error("The catalog service is unavailable. Please try again shortly.");
  await db.insert(catalogItems).values(storeCatalogSeed.map((item) => ({
    ...item,
    originalPrice: item.originalPrice ?? null,
    isActive: "yes" as const,
  }))).onDuplicateKeyUpdate({ set: { id: sql`${catalogItems.id}` } });
  return db.select({
    id: catalogItems.id,
    kind: catalogItems.kind,
    slug: catalogItems.slug,
    title: catalogItems.title,
    category: catalogItems.category,
    price: catalogItems.price,
    originalPrice: catalogItems.originalPrice,
    catalogPriority: catalogItems.catalogPriority,
    description: catalogItems.description,
    duration: catalogItems.duration,
    lessonCount: catalogItems.lessonCount,
    accent: catalogItems.accent,
  }).from(catalogItems).where(eq(catalogItems.isActive, "yes")).orderBy(asc(catalogItems.catalogPriority));
}

export async function createStoreOrder(userId: number, lines: ValidatedOrderLine[], total: number) {
  const db = await getDb();
  if (!db) throw new Error("The order service is unavailable. Please try again shortly.");
  const uniqueLines = [...lines].sort((left, right) => left.catalogItemId.localeCompare(right.catalogItemId));
  if (new Set(uniqueLines.map((line) => line.catalogItemId)).size !== uniqueLines.length) throw new DuplicatePurchaseError(uniqueLines.map((line) => line.catalogItemId));
  const orderId = `TNT-${randomUUID().toUpperCase()}`;
  return db.transaction(async (tx) => {
    try {
      await tx.insert(purchaseReservations).values(uniqueLines.map((line) => ({ userId, catalogItemId: line.catalogItemId, orderId, status: "pending_payment" as const })));
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      const existing = await tx.select({ catalogItemId: purchaseReservations.catalogItemId, orderId: purchaseReservations.orderId, status: purchaseReservations.status }).from(purchaseReservations).where(and(eq(purchaseReservations.userId, userId), inArray(purchaseReservations.catalogItemId, uniqueLines.map((line) => line.catalogItemId))));
      const orderIds = new Set(existing.map((item) => item.orderId));
      if (existing.length === uniqueLines.length && orderIds.size === 1) {
        const existingOrderId = existing[0]!.orderId;
        const [existingOrder] = await tx.select({ total: orders.total }).from(orders).where(eq(orders.id, existingOrderId)).limit(1);
        if (existingOrder) return { orderId: existingOrderId, total: existingOrder.total, lineCount: uniqueLines.length, reused: true };
      }
      throw new DuplicatePurchaseError(existing.map((item) => item.catalogItemId));
    }
    await tx.insert(orders).values({ id: orderId, userId, total, status: "pending_payment" });
    await tx.insert(orderItems).values(uniqueLines.map((line) => ({ orderId, ...line })));
    return { orderId, total, lineCount: uniqueLines.length, reused: false };
  });
}

export async function createContactEnquiry(input: { name: string; email: string; message: string }) {
  const db = await getDb();
  if (!db) throw new Error("The contact service is unavailable. Please try again shortly.");
  await db.insert(contactEnquiries).values({ ...input, status: "new" });
  return { success: true } as const;
}

export async function getLearnerAccountSummary(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("The account service is unavailable. Please try again shortly.");
  const [learnerOrders, learnerAccess, learnerPurchases] = await Promise.all([
    db.select({ id: orders.id, total: orders.total, status: orders.status, createdAt: orders.createdAt }).from(orders).where(eq(orders.userId, userId)).orderBy(asc(orders.createdAt)),
    db.select({ catalogItemId: learningAccess.catalogItemId, status: learningAccess.status, grantedAt: learningAccess.grantedAt }).from(learningAccess).where(eq(learningAccess.userId, userId)).orderBy(asc(learningAccess.grantedAt)),
    db.select({ catalogItemId: purchaseReservations.catalogItemId, orderId: purchaseReservations.orderId, status: purchaseReservations.status, createdAt: purchaseReservations.createdAt }).from(purchaseReservations).where(eq(purchaseReservations.userId, userId)).orderBy(asc(purchaseReservations.createdAt)),
  ]);
  return { orders: learnerOrders, access: learnerAccess, purchases: learnerPurchases };
}
