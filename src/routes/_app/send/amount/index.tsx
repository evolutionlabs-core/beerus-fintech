import { noop } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import SendAmountFlow from "#/components/send/amount/SendAmountFlow";
import SendAmountSkeleton from "#/components/send/amount/SendAmountSkeleton";
import { accountLookupQueryOptions, accountOverviewQueryOptions } from "#/lib/queries";
import { isAccountNumber } from "#/lib/send";

type SendAmountSearch = {
  account?: string;
  bank?: string;
};

const SendAmountPage = () => {
  const { account = "", bank = "" } = Route.useSearch();

  return (
    <div className="mx-auto flex w-full max-w-140 flex-col gap-6">
      <AsyncBoundary
        fallback={<SendAmountSkeleton />}
        errorTitle="Couldn't load this recipient"
        resetKeys={[bank, account]}
      >
        <SendAmountFlow key={`${bank}:${account}`} accountNumber={account} bankName={bank} />
      </AsyncBoundary>
    </div>
  );
};

export const Route = createFileRoute("/_app/send/amount/")({
  validateSearch: (search: Record<string, unknown>): SendAmountSearch => ({
    account: isAccountNumber(search.account) ? search.account : undefined,
    bank: typeof search.bank === "string" && search.bank ? search.bank : undefined,
  }),
  beforeLoad: ({ search }): void => {
    if (!search.account || !search.bank) throw redirect({ to: "/send", replace: true });
  },
  loaderDeps: ({ search }) => ({ account: search.account ?? "", bank: search.bank ?? "" }),
  loader: ({ context: { queryClient }, deps }): void => {
    queryClient.query(accountLookupQueryOptions(deps.bank, deps.account)).catch(noop);
    queryClient.query(accountOverviewQueryOptions).catch(noop);
  },
  head: () => ({ meta: [{ title: "Send money · Beerus" }] }),
  component: SendAmountPage,
});
