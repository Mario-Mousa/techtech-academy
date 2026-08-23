import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { getAccountSession, type AccountSession } from "../accountSession";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: AccountSession | null;
};

export async function createContext(opts: CreateExpressContextOptions): Promise<TrpcContext> {
  const ctx = { req: opts.req, res: opts.res } as Pick<TrpcContext, "req" | "res">;
  return { ...ctx, user: await getAccountSession(ctx) };
}
