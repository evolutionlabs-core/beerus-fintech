import { Link } from "@tanstack/react-router";

import { formatSignedNaira } from "#/lib/format";
import { getTransferMeta } from "#/lib/transfers";
import type { TransferListItem } from "#/lib/types";

import TransferIcon from "./TransferIcon";
import TransferStatusChip from "./TransferStatusChip";

type TransferRowProps = {
  transfer: TransferListItem;
};

const TransferRow = ({ transfer }: TransferRowProps) => {
  const amountTone = transfer.direction === "in" ? "text-bf-credit" : "text-bf-ink";

  return (
    <Link
      to="/transactions/$transaction_id"
      params={{ transaction_id: transfer.id }}
      className="flex cursor-pointer items-center gap-3 rounded-bf-md bg-bf-surface-muted p-4 transition-colors hover:bg-bf-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-brand-text md:px-6"
    >
      <TransferIcon direction={transfer.direction} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-bf-body text-bf-ink">{transfer.counterparty_name}</span>
        <span className="truncate text-bf-meta text-bf-ink-muted">{getTransferMeta(transfer)}</span>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <span className={`whitespace-nowrap text-bf-amount tabular-nums ${amountTone}`}>
          {formatSignedNaira(transfer.amount_minor, transfer.direction)}
        </span>
        <TransferStatusChip status={transfer.status} />
      </div>
    </Link>
  );
};

export default TransferRow;
