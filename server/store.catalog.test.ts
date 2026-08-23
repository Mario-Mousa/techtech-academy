import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("store.catalog.list", () => {
  it("exposes a public, price-bearing catalog without client-controlled totals", async () => {
    const result = await appRouter.createCaller(createPublicContext()).store.catalog.list();
    expect(result.length).toBeGreaterThan(0);
    expect(result.find((item) => item.id === "fullstack-shop")).toMatchObject({
      kind: "course",
      price: 1499,
      catalogPriority: 1,
    });
  });
});
