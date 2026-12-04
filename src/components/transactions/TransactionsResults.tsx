import { useSuspenseQuery } from "@tanstack/react-query";

import TransferGroup from "#/components/transfers/TransferGroup";
import { formatMonthYear } from "#/lib/format";
import { transfersByMonthQueryOptions } from "#/lib/queries";
import { filterTransfers, groupTransfersByDay, summarizeTransfers } from "#/lib/transfers";
import type { TransferFilter } from "#/lib/transfers";

import TransactionsSummaryTiles from "./TransactionsSummaryTiles";

type TransactionsResultsProps = {
  month: string;
  query: string;
  filter: TransferFilter;
};

const TransactionsResults = ({ month, query, filter }: TransactionsResultsProps) => {
  const { data: transfers } = useSuspenseQuery(transfersByMonthQueryOptions(month));
  const visible = filterTransfers(transfers, { filter, query });

  return (
    <div className="flex flex-col gap-7">
      <TransactionsSummaryTiles summary={summarizeTransfers(transfers)} />

      <section aria-label="Transaction list" className="flex flex-col gap-4">
        {visible.length === 0 ? (
          <p className="rounded-bf-md bg-bf-surface-muted px-6 py-12 text-center text-bf-body text-bf-ink-muted">
            No transactions match this filter in {formatMonthYear(month)}.
          </p>
        ) : (
          groupTransfersByDay(visible, new Date()).map((group) => (
            <TransferGroup
              key={group.key}
              label={group.label}
              transfers={group.transfers}
              showCount={filter !== "charges"}
              showCharges
              onlyCharges={filter === "charges"}
            />
          ))
        )}
      </section>

      <p className="text-bf-label font-normal text-bf-ink-muted">
        Showing {visible.length} of {transfers.length}
      </p>
    </div>
  );
};

export default TransactionsResults;
