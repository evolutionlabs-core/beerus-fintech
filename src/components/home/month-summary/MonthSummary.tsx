import { useSuspenseQuery } from "@tanstack/react-query";

import { formatMonthName, formatNaira } from "#/lib/format";
import { monthSummaryQueryOptions } from "#/lib/queries";

import SummaryMeter from "./SummaryMeter";

const MonthSummary = () => {
  const { data: summary } = useSuspenseQuery(monthSummaryQueryOptions);
  const { money_in_minor: moneyIn, money_out_minor: moneyOut } = summary;
  const scale = Number(moneyIn > moneyOut ? moneyIn : moneyOut) || 1;

  return (
    <section
      aria-labelledby="month-summary-heading"
      className="flex flex-col gap-5 rounded-bf-lg bg-bf-surface-muted p-6"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="month-summary-heading" className="text-bf-section-title text-bf-ink">
          {formatMonthName(summary.month)}
        </h2>
        <span className="text-bf-meta text-bf-ink-muted">So far</span>
      </div>
      <SummaryMeter label="Money in" amount={moneyIn} scale={scale} direction="in" />
      <SummaryMeter label="Money out" amount={moneyOut} scale={scale} direction="out" />
      <div className="flex justify-between gap-3 border-t border-bf-line pt-4 text-bf-label">
        <span className="font-normal text-bf-ink-muted">Fees and stamp duty</span>
        <span className="text-bf-ink tabular-nums">{formatNaira(summary.charges_minor)}</span>
      </div>
    </section>
  );
};

export default MonthSummary;
