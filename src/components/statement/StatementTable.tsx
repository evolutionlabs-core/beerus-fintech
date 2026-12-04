import { formatDateTime, formatNaira } from "#/lib/format";
import { countsTowardBalance } from "#/lib/statement";
import { getTotalDebited } from "#/lib/transfers";
import type { TransferDetail } from "#/lib/types";

const STATUS_LABELS = {
  succeeded: "Successful",
  pending: "Pending",
  failed: "Failed",
} as const satisfies Record<TransferDetail["status"], string>;

const CELL = "border-b border-bf-line px-2 py-2.5 align-top";

type StatementRowProps = {
  transfer: TransferDetail;
};

const StatementRow = ({ transfer }: StatementRowProps) => {
  const isIn = transfer.direction === "in";
  const charges = transfer.fee_minor + transfer.stamp_duty_minor;
  const counts = countsTowardBalance(transfer);

  return (
    <tr>
      <td className={`${CELL} whitespace-nowrap`}>{formatDateTime(transfer.created_at)}</td>
      <td className={CELL}>
        <span className="block text-bf-ink">{transfer.counterparty_name}</span>
        <span className="block text-bf-ink-muted">
          {[transfer.counterparty_bank_name, transfer.narration].filter(Boolean).join(" · ")}
        </span>
      </td>
      <td className={`${CELL} [overflow-wrap:anywhere] text-bf-ink-muted`}>
        {transfer.session_id ?? "In-app"}
      </td>
      <td className={CELL}>
        {STATUS_LABELS[transfer.status]}
        {!counts && (
          <span className="block text-bf-ink-muted">
            Refunded {formatNaira(getTotalDebited(transfer))}
          </span>
        )}
      </td>
      <td className={`${CELL} text-right tabular-nums`}>
        {counts && isIn ? formatNaira(transfer.amount_minor) : ""}
      </td>
      <td className={`${CELL} text-right tabular-nums`}>
        {counts && !isIn ? formatNaira(transfer.amount_minor) : ""}
      </td>
      <td className={`${CELL} text-right tabular-nums`}>
        {counts && charges > 0n ? formatNaira(charges) : ""}
      </td>
    </tr>
  );
};

type StatementTableProps = {
  transfers: TransferDetail[];
};

const StatementTable = ({ transfers }: StatementTableProps) => {
  if (transfers.length === 0) {
    return (
      <p className="rounded-bf-md bg-bf-surface-muted px-6 py-10 text-center text-bf-body text-bf-ink-muted">
        No transactions this month.
      </p>
    );
  }

  return (
    <table className="w-full border-collapse text-left text-bf-meta text-bf-ink">
      <thead className="text-bf-ink-muted">
        <tr>
          <th className={`${CELL} font-medium`}>Date</th>
          <th className={`${CELL} font-medium`}>Description</th>
          <th className={`${CELL} font-medium`}>Session ID</th>
          <th className={`${CELL} font-medium`}>Status</th>
          <th className={`${CELL} text-right font-medium`}>Money in</th>
          <th className={`${CELL} text-right font-medium`}>Money out</th>
          <th className={`${CELL} text-right font-medium`}>Charges</th>
        </tr>
      </thead>
      <tbody>
        {transfers.map((transfer) => (
          <StatementRow key={transfer.id} transfer={transfer} />
        ))}
      </tbody>
    </table>
  );
};

export default StatementTable;
