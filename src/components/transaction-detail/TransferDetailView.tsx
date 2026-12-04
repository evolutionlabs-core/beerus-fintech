import { useSuspenseQuery } from "@tanstack/react-query";

import { accountOverviewQueryOptions, transferQueryOptions } from "#/lib/queries";

import TransferBreakdown from "./TransferBreakdown";
import TransferDetailHeader from "./TransferDetailHeader";
import TransferDetailsList from "./TransferDetailsList";
import TransferNotFound from "./TransferNotFound";
import TransferProgress from "./TransferProgress";
import TransferStatusNotice from "./TransferStatusNotice";

type TransferDetailViewProps = {
  transferId: string;
};

const TransferDetailView = ({ transferId }: TransferDetailViewProps) => {
  const { data: transfer } = useSuspenseQuery(transferQueryOptions(transferId));
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);

  if (!transfer) return <TransferNotFound />;

  const showBreakdown = transfer.direction === "out" && transfer.status !== "failed";

  return (
    <>
      <TransferDetailHeader transfer={transfer} account={account} />
      <TransferStatusNotice transfer={transfer} />
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-6">
          {showBreakdown && <TransferBreakdown transfer={transfer} />}
          <TransferDetailsList transfer={transfer} />
        </div>
        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-6">
          <TransferProgress transfer={transfer} />
        </aside>
      </div>
    </>
  );
};

export default TransferDetailView;
