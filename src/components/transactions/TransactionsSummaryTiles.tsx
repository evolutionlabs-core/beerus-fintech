import { formatNaira } from "#/lib/format";
import type { TransfersSummary } from "#/lib/transfers";

import SummaryTile from "./SummaryTile";

type TransactionsSummaryTilesProps = {
  summary: TransfersSummary;
};

const TransactionsSummaryTiles = ({ summary }: TransactionsSummaryTilesProps) => (
  <dl className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2">
    <SummaryTile
      label="Money in"
      value={`+${formatNaira(summary.moneyIn)}`}
      valueClassName="text-bf-credit"
    />
    <SummaryTile label="Money out" value={formatNaira(summary.moneyOut)} />
    <SummaryTile label="Transactions" value={String(summary.count)} />
  </dl>
);

export default TransactionsSummaryTiles;
