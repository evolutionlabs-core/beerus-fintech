import { useSuspenseQuery } from "@tanstack/react-query";

import TransferNotFound from "#/components/transaction-detail/TransferNotFound";
import TransferReceipt from "#/components/transaction-detail/TransferReceipt";
import { accountOverviewQueryOptions, transferQueryOptions } from "#/lib/queries";

import PrintActions from "./PrintActions";

type ReceiptPrintViewProps = {
  transferId: string;
};

const ReceiptPrintView = ({ transferId }: ReceiptPrintViewProps) => {
  const { data: transfer } = useSuspenseQuery(transferQueryOptions(transferId));
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);

  if (!transfer) return <TransferNotFound />;

  return (
    <>
      <PrintActions />
      <div className="mx-auto w-full max-w-140">
        <TransferReceipt transfer={transfer} account={account} />
      </div>
    </>
  );
};

export default ReceiptPrintView;
