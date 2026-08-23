import { router } from "./core/trpc";
import { storeRouter } from "./routers/store";
import { adminRouter } from "./routers/admin";
import { accountAuthRouter } from "./routers/accountAuth";

export const appRouter = router({
  store: storeRouter,
  accountAuth: accountAuthRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
