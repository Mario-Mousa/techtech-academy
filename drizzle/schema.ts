import { int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  authProvider: mysqlEnum("authProvider", ["password", "external"]).default("password").notNull(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const catalogItems = mysqlTable("catalogItems", {
  id: varchar("id", { length: 80 }).primaryKey(),
  kind: mysqlEnum("kind", ["course", "diploma"]).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  title: varchar("title", { length: 220 }).notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  description: text("description"),
  duration: varchar("duration", { length: 80 }),
  lessonCount: int("lessonCount").default(0).notNull(),
  accent: varchar("accent", { length: 32 }),
  price: int("price").notNull(),
  originalPrice: int("originalPrice"),
  catalogPriority: int("catalogPriority").default(999).notNull(),
  isActive: mysqlEnum("isActive", ["yes", "no"]).default("yes").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const orders = mysqlTable("orders", {
  id: varchar("id", { length: 48 }).primaryKey(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["pending_payment", "paid", "cancelled"]).default("pending_payment").notNull(),
  total: int("total").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const orderItems = mysqlTable("orderItems", {
  id: int("id").autoincrement().primaryKey(),
  orderId: varchar("orderId", { length: 48 }).notNull(),
  catalogItemId: varchar("catalogItemId", { length: 80 }).notNull(),
  productType: mysqlEnum("productType", ["course", "diploma"]).notNull(),
  title: varchar("title", { length: 220 }).notNull(),
  unitPrice: int("unitPrice").notNull(),
  quantity: int("quantity").notNull(),
});

export const learningAccess = mysqlTable("learningAccess", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  catalogItemId: varchar("catalogItemId", { length: 80 }).notNull(),
  orderId: varchar("orderId", { length: 48 }),
  status: mysqlEnum("status", ["active", "revoked"]).default("active").notNull(),
  grantedAt: timestamp("grantedAt").defaultNow().notNull(),
  revokedAt: timestamp("revokedAt"),
}, (table) => [uniqueIndex("learningAccess_user_catalog_unique").on(table.userId, table.catalogItemId)]);

export const purchaseReservations = mysqlTable("purchaseReservations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  catalogItemId: varchar("catalogItemId", { length: 80 }).notNull(),
  orderId: varchar("orderId", { length: 48 }).notNull(),
  status: mysqlEnum("status", ["pending_payment", "paid", "cancelled"]).default("pending_payment").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [uniqueIndex("purchaseReservations_user_catalog_unique").on(table.userId, table.catalogItemId)]);

export const contactEnquiries = mysqlTable("contactEnquiries", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["new", "in_progress", "resolved"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type CatalogItem = typeof catalogItems.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type ContactEnquiry = typeof contactEnquiries.$inferSelect;
export type LearningAccess = typeof learningAccess.$inferSelect;
