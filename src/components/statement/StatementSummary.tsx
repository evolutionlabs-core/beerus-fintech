import { formatNaira } from "#/lib/format";
import { getStatementTotals } from "#/lib/statement";
import type { Statement } from "#/lib/types";

type StatementSummaryProps = {
  statement: Statement;
};

const StatementSummary = ({ statement }: StatementSummaryProps) => {
  const totals = getStatementTotals(statement);
  const items = [
    { label: "Opening balance", value: statement.opening_balance_minor },
    { label: "Money in", value: totals.moneyIn },
    { label: "Money out", value: totals.moneyOut },
    { label: "Charges", value: totals.charges },
    { label: "Closing balance", value: statement.closing_balance_minor },
  ];

  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5 print:grid-cols-5">
      {items.map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-1 rounded-bf-md bg-bf-surface-muted p-3">
          <dt className="text-bf-meta text-bf-ink-muted">{label}</dt>
          <dd className="text-bf-button text-bf-ink tabular-nums">{formatNaira(value)}</dd>
        </div>
      ))}
    </dl>
  );
};

export default StatementSummary;
