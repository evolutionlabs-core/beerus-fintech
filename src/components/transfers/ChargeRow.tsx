import { ReceiptIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { formatNaira, formatTime } from "#/lib/format";
import type { TransferListItem } from "#/lib/types";

type ChargeRowProps = {
  transfer: TransferListItem;
  label: string;
};

const ChargeRow = ({ transfer, label }: ChargeRowProps) => (
  <Link
    to="/transactions/$transaction_id"
    params={{ transaction_id: transfer.id }}
    className="flex cursor-pointer items-center gap-3 rounded-bf-md bg-bf-surface-muted p-4 transition-colors hover:bg-bf-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-brand-text md:px-6"
  >
    <span
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center rounded-bf-full bg-bf-surface text-bf-ink"
    >
      <ReceiptIcon size={18} />
    </span>
    <div className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-bf-body text-bf-ink">{label}</span>
      <span className="truncate text-bf-meta text-bf-ink-muted">
        {formatTime(transfer.created_at)} · Charges
      </span>
    </div>
    <span className="shrink-0 whitespace-nowrap text-bf-amount text-bf-ink tabular-nums">
      {formatNaira(transfer.fee_minor + transfer.stamp_duty_minor)}
    </span>
  </Link>
);

export default ChargeRow;
