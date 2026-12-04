import { noop } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import ReceiptPrintView from "#/components/print/ReceiptPrintView";
import { accountOverviewQueryOptions, transferQueryOptions } from "#/lib/queries";

const ReceiptPage = () => {
  const { transaction_id: transactionId } = Route.useParams();

  return (
    <AsyncBoundary
      fallback={<p className="text-bf-body text-bf-ink-muted">Preparing your receipt…</p>}
      errorTitle="Couldn't load this receipt"
      resetKeys={[transactionId]}
    >
      <ReceiptPrintView transferId={transactionId} />
    </AsyncBoundary>
  );
};

export const Route = createFileRoute("/_print/receipt/$transaction_id")({
  loader: ({ context: { queryClient }, params }): void => {
    queryClient.query(transferQueryOptions(params.transaction_id)).catch(noop);
    queryClient.query(accountOverviewQueryOptions).catch(noop);
  },
  head: () => ({ meta: [{ title: "Receipt · Beerus" }] }),
  component: ReceiptPage,
});
