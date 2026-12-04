import { noop } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import TransactionsHeader from "#/components/transactions/TransactionsHeader";
import TransactionsResults from "#/components/transactions/TransactionsResults";
import TransactionsResultsSkeleton from "#/components/transactions/TransactionsResultsSkeleton";
import TransactionsToolbar from "#/components/transactions/TransactionsToolbar";
import TransferFilterChips from "#/components/transactions/TransferFilterChips";
import { getRecentMonthKeys, isMonthKey, toMonthKey } from "#/lib/format";
import { accountOverviewQueryOptions, transfersByMonthQueryOptions } from "#/lib/queries";
import { isTransferFilter } from "#/lib/transfers";
import type { TransferFilter } from "#/lib/transfers";

type TransactionsSearch = {
  q?: string;
  month?: string;
  filter?: TransferFilter;
};

const MONTH_OPTIONS_COUNT = 3;

const getCurrentMonth = (): string => toMonthKey(new Date());

const TransactionsPage = () => {
  const { q = "", month = getCurrentMonth(), filter = "all" } = Route.useSearch();
  const navigate = Route.useNavigate();

  const updateSearch = (next: TransactionsSearch): void => {
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true });
  };

  return (
    <div className="flex flex-col gap-7">
      <TransactionsHeader month={month} />
      <TransactionsToolbar
        query={q}
        month={month}
        months={getRecentMonthKeys(MONTH_OPTIONS_COUNT, new Date())}
        onQueryChange={(value) => updateSearch({ q: value || undefined })}
        onMonthChange={(value) => updateSearch({ month: value })}
      />
      <TransferFilterChips
        filter={filter}
        onChange={(value) => updateSearch({ filter: value === "all" ? undefined : value })}
      />
      <AsyncBoundary
        fallback={<TransactionsResultsSkeleton />}
        errorTitle="Couldn't load transactions"
        resetKeys={[month]}
      >
        <TransactionsResults month={month} query={q} filter={filter} />
      </AsyncBoundary>
    </div>
  );
};

export const Route = createFileRoute("/_app/transactions/")({
  validateSearch: (search: Record<string, unknown>): TransactionsSearch => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    month: isMonthKey(search.month) ? search.month : undefined,
    filter: isTransferFilter(search.filter) && search.filter !== "all" ? search.filter : undefined,
  }),
  loaderDeps: ({ search }) => ({ month: search.month ?? getCurrentMonth() }),
  loader: ({ context: { queryClient }, deps }): void => {
    queryClient.query(accountOverviewQueryOptions).catch(noop);
    queryClient.query(transfersByMonthQueryOptions(deps.month)).catch(noop);
  },
  head: () => ({ meta: [{ title: "Transactions · Beerus" }] }),
  component: TransactionsPage,
});
