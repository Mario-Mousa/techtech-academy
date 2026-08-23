import { z } from "zod";
import { createContactEnquiry, createStoreOrder, DuplicatePurchaseError, getLearnerAccountSummary, listActiveCatalogItems } from "../storeDb";
import { TRPCError } from "@trpc/server";
import { accountProcedure, publicProcedure, router } from "../core/trpc";

const lineSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["course", "diploma"]),
  quantity: z.literal(1),
});

export const storeRouter = router({
  catalog: router({
    list: publicProcedure.query(() => listActiveCatalogItems()),
  }),
  contact: router({
    submit: publicProcedure.input(z.object({
      name: z.string().trim().min(2).max(160),
      email: z.string().trim().email().max(320),
      message: z.string().trim().min(10).max(5000),
    })).mutation(({ input }) => createContactEnquiry(input)),
  }),
  orders: router({
    create: accountProcedure.input(z.object({ items: z.array(lineSchema).min(1).max(20).superRefine((items, issue) => {
      const ids = new Set<string>();
      items.forEach((item, index) => {
        const key = `${item.kind}:${item.id}`;
        if (ids.has(key)) issue.addIssue({ code: "custom", path: [index, "id"], message: "Each course or diploma can be selected once." });
        ids.add(key);
      });
    }) })).mutation(async ({ ctx, input }) => {
      const catalog = await listActiveCatalogItems();
      const lines = input.items.map((requestLine) => {
        const item = catalog.find((candidate) => candidate.id === requestLine.id && candidate.kind === requestLine.kind);
        if (!item) throw new Error("One or more items in the checkout request are not available.");
        return { catalogItemId: item.id, productType: item.kind, title: item.title, unitPrice: item.price, quantity: requestLine.quantity } as const;
      });
      const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
      try {
        return await createStoreOrder(ctx.account.id, lines, total);
      } catch (error) {
        if (error instanceof DuplicatePurchaseError) throw new TRPCError({ code: "CONFLICT", message: "You already own, or have a checkout in progress for, one or more selected items." });
        throw error;
      }
    }),
  }),
  account: router({
    summary: accountProcedure.query(({ ctx }) => getLearnerAccountSummary(ctx.account.id)),
  }),
});
