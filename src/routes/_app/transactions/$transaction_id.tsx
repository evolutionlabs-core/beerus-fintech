import { noop } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import BackLink from "#/components/BackLink";
import TransferDetailSkeleton from "#/components/transaction-detail/TransferDetailSkeleton";
import TransferDetailView from "#/components/transaction-detail/TransferDetailView";
import { accountOverviewQueryOptions, transferQueryOptions } from "#/lib/queries";

const TransactionDetailPage = () => {
  const { transaction_id: transactionId } = Route.useParams();

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-8">
      <BackLink to="/transactions" label="Transactions" />
      <AsyncBoundary
        fallback={<TransferDetailSkeleton />}
        errorTitle="Couldn't load this transaction"
        resetKeys={[transactionId]}
      >
        <TransferDetailView transferId={transactionId} />
      </AsyncBoundary>
    </div>
  );
};

export const Route = createFileRoute("/_app/transactions/$transaction_id")({
  loader: ({ context: { queryClient }, params }): void => {
    queryClient.query(transferQueryOptions(params.transaction_id)).catch(noop);
    queryClient.query(accountOverviewQueryOptions).catch(noop);
  },
  head: () => ({ meta: [{ title: "Transaction · Beerus" }] }),
  component: TransactionDetailPage,
});
