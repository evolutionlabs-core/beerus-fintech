import { Label, Meter } from "@heroui/react";

import type { Transfer } from "#/db/schema";
import { formatSignedNaira } from "#/lib/format";

type SummaryMeterProps = {
  label: string;
  amount: bigint;
  scale: number;
  direction: Transfer["direction"];
};

const SummaryMeter = ({ label, amount, scale, direction }: SummaryMeterProps) => {
  const isMoneyIn = direction === "in";

  return (
    <Meter
      value={Number(amount)}
      maxValue={scale}
      valueLabel={formatSignedNaira(amount, direction)}
      color={isMoneyIn ? "success" : "default"}
      className="gap-y-2"
    >
      <Label className="text-bf-label font-normal text-bf-ink-muted">{label}</Label>
      <Meter.Output
        className={`text-bf-amount tabular-nums ${isMoneyIn ? "text-bf-credit" : "text-bf-ink"}`}
      />
      <Meter.Track className="h-2 bg-bf-surface">
        <Meter.Fill />
      </Meter.Track>
    </Meter>
  );
};

export default SummaryMeter;
