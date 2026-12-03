import { useSuspenseQuery } from "@tanstack/react-query";

import TransferGroup from "#/components/transfers/TransferGroup";
import { recentTransfersQueryOptions } from "#/lib/queries";
import { groupTransfersByDay } from "#/lib/transfers";

import RecentTransfersEmpty from "./RecentTransfersEmpty";

const RecentTransfersList = () => {
  const { data: transfers } = useSuspenseQuery(recentTransfersQueryOptions);

  if (transfers.length === 0) return <RecentTransfersEmpty />;

  return (
    <div className="flex flex-col gap-4">
      {groupTransfersByDay(transfers, new Date()).map((group) => (
        <TransferGroup
          key={group.key}
          label={group.label}
          transfers={group.transfers}
          showCharges
        />
      ))}
    </div>
  );
};

export default RecentTransfersList;
