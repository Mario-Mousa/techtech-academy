import { trpc } from "@/lib/trpc";

export function usePurchaseAvailability(id: string) {
  const account = trpc.accountAuth.me.useQuery();
  const summary = trpc.store.account.summary.useQuery(undefined, { enabled: Boolean(account.data) });
  const purchase = summary.data?.purchases.find((item) => item.catalogItemId === id);
  return { isSignedIn: Boolean(account.data), isLoading: account.isLoading || Boolean(account.data && summary.isLoading), purchase };
}
