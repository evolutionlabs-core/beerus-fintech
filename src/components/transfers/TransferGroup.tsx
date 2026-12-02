import type { TransferListItem } from "#/lib/types";

import TransferRow from "./TransferRow";

type TransferGroupProps = {
  label: string;
  transfers: TransferListItem[];
  showCount?: boolean;
};

const formatCount = (count: number): string =>
  `${count} ${count === 1 ? "transaction" : "transactions"}`;

const TransferGroup = ({ label, transfers, showCount = false }: TransferGroupProps) => (
  <div className="flex flex-col gap-2">
    <h3 className="flex items-center gap-3 pt-1 text-bf-label text-bf-ink-muted">
      {label}
      <span aria-hidden className="flex-1 border-t border-bf-line" />
      {showCount && (
        <span className="font-normal tabular-nums">{formatCount(transfers.length)}</span>
      )}
    </h3>
    <ul className="flex flex-col gap-2">
      {transfers.map((transfer) => (
        <li key={transfer.id}>
          <TransferRow transfer={transfer} />
        </li>
      ))}
    </ul>
  </div>
);

export default TransferGroup;
