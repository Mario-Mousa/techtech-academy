import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { orderItems, orders, purchaseReservations, users } from "../drizzle/schema";
import { registerConventionalAccount } from "./accountDb";
import { getDb } from "./db";
import { createStoreOrder, listActiveCatalogItems } from "./storeDb";

let testUserId: number | undefined;
let testEmail: string | undefined;
let createdOrderIds: string[] = [];

afterAll(async () => {
  const db = await getDb();
  if (!db || !testUserId) return;
  if (createdOrderIds.length) await db.delete(orderItems).where(inArray(orderItems.orderId, createdOrderIds));
  await db.delete(purchaseReservations).where(eq(purchaseReservations.userId, testUserId));
  if (createdOrderIds.length) await db.delete(orders).where(inArray(orders.id, createdOrderIds));
  if (testEmail) await db.delete(users).where(eq(users.email, testEmail));
});

describe("store checkout duplicate purchase protection", () => {
  it("creates one reservation and one order when two identical checkout requests arrive concurrently", async () => {
    const email = `race-${Date.now()}@example.com`;
    testEmail = email;
    const registered = await registerConventionalAccount({ name: "Race Test Learner", email, password: "SafePassword123!" });
    if (!registered.ok) throw new Error("Could not create the race-condition test account.");
    testUserId = registered.account.id;
    const product = (await listActiveCatalogItems()).find((item) => item.kind === "course");
    if (!product) throw new Error("No course was available for the race-condition test.");
    const line = { catalogItemId: product.id, productType: product.kind, title: product.title, unitPrice: product.price, quantity: 1 as const };

    const [first, second] = await Promise.all([
      createStoreOrder(testUserId, [line], product.price),
      createStoreOrder(testUserId, [line], product.price),
    ]);
    createdOrderIds = [first.orderId];

    expect(first.orderId).toBe(second.orderId);
    expect([first.reused, second.reused].filter(Boolean)).toHaveLength(1);
    const db = await getDb();
    if (!db) throw new Error("Database unavailable during verification.");
    const reservations = await db.select().from(purchaseReservations).where(eq(purchaseReservations.userId, testUserId));
    const persistedOrders = await db.select().from(orders).where(eq(orders.userId, testUserId));
    const persistedLines = await db.select().from(orderItems).where(eq(orderItems.orderId, first.orderId));
    expect(reservations).toHaveLength(1);
    expect(persistedOrders).toHaveLength(1);
    expect(persistedLines).toHaveLength(1);
  }, 15000);
});
