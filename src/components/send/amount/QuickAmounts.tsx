import { Button } from "@heroui/react";

import { splitNaira } from "#/lib/format";

const QUICK_AMOUNTS = [1_000, 5_000, 10_000, 20_000] as const;

type QuickAmountsProps = {
  onPick: (amount: string) => void;
};

const QuickAmounts = ({ onPick }: QuickAmountsProps) => (
  <div className="flex flex-wrap gap-2">
    {QUICK_AMOUNTS.map((amount) => (
      <Button
        key={amount}
        size="sm"
        variant="outline"
        onPress={() => onPick(String(amount))}
        className="h-8 rounded-bf-full border-bf-line px-3.5 text-bf-label font-normal text-bf-ink tabular-nums"
      >
        {splitNaira(BigInt(amount) * 100n).whole}
      </Button>
    ))}
  </div>
);

export default QuickAmounts;
