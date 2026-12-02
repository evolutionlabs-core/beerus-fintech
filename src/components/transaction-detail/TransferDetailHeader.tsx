import TransferIcon from "#/components/transfers/TransferIcon";
import TransferStatusChip from "#/components/transfers/TransferStatusChip";
import { formatDayAndTime, formatNaira } from "#/lib/format";
import { getTotalDebited, getTransferHeadline } from "#/lib/transfers";
import type { AccountOverview, TransferDetail } from "#/lib/types";

import TransferDetailActions from "./TransferDetailActions";

type TransferDetailHeaderProps = {
  transfer: TransferDetail;
  account: AccountOverview;
};

const TransferDetailHeader = ({ transfer, account }: TransferDetailHeaderProps) => {
  const isIncoming = transfer.direction === "in";
  const amount = isIncoming
    ? `+${formatNaira(transfer.amount_minor)}`
    : formatNaira(getTotalDebited(transfer));

  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="flex items-center gap-4">
        <TransferIcon direction={transfer.direction} size="lg" />
        <div className="flex flex-col gap-0.5">
          <span className="text-bf-label font-normal text-bf-ink-muted">
            {getTransferHeadline(transfer)}
          </span>
          <h1
            className={`text-bf-balance tabular-nums ${isIncoming ? "text-bf-credit" : "text-bf-ink"}`}
          >
            {amount}
          </h1>
          <span className="flex items-center gap-2 text-bf-label font-normal text-bf-ink-muted">
            <TransferStatusChip status={transfer.status} showSuccess />
            {formatDayAndTime(transfer.created_at, new Date())}
          </span>
        </div>
      </div>
      <TransferDetailActions transfer={transfer} account={account} />
    </div>
  );
};

export default TransferDetailHeader;
