import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { authenticateConventionalAccount, registerConventionalAccount } from "../accountDb";
import { clearAccountSessionCookie, createAccountSession, getAccountSession, setAccountSessionCookie } from "../accountSession";
import { publicProcedure, router } from "../core/trpc";

const credentialsSchema = z.object({ email: z.string().trim().email().max(320), password: z.string().min(8).max(256) });

export const accountAuthRouter = router({
  me: publicProcedure.query(({ ctx }) => getAccountSession(ctx)),
  register: publicProcedure.input(credentialsSchema.extend({ name: z.string().trim().min(2).max(160) })).mutation(async ({ ctx, input }) => {
    const result = await registerConventionalAccount(input);
    if (!result.ok) throw new TRPCError({ code: "CONFLICT", message: result.reason === "administrator_email" ? "This email is reserved for administrator sign-in." : "An account already exists for this email. Please sign in." });
    const token = await createAccountSession(result.account);
    setAccountSessionCookie(ctx, token);
    return { account: { id: result.account.id, email: result.account.email, name: result.account.name, role: result.account.role }, destination: "/account" } as const;
  }),
  login: publicProcedure.input(credentialsSchema).mutation(async ({ ctx, input }) => {
    const result = await authenticateConventionalAccount(input.email, input.password);
    if (!result.ok) throw new TRPCError({ code: result.reason === "account_missing" ? "NOT_FOUND" : "UNAUTHORIZED", message: result.reason === "account_missing" ? "No account exists for this email. Create an account first." : "The password is incorrect." });
    const token = await createAccountSession(result.account);
    setAccountSessionCookie(ctx, token);
    return { account: { id: result.account.id, email: result.account.email, name: result.account.name, role: result.account.role }, destination: result.account.role === "admin" ? "/admin" : "/account" } as const;
  }),
  logout: publicProcedure.mutation(({ ctx }) => {
    clearAccountSessionCookie(ctx);
    return { success: true } as const;
  }),
});
