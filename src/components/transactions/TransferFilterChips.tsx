import { ToggleButton } from "@heroui/react";

import { TRANSFER_FILTERS } from "#/lib/transfers";
import type { TransferFilter } from "#/lib/transfers";

const FILTER_LABELS = {
  all: "All",
  in: "Money in",
  out: "Money out",
  charges: "Charges",
  pending: "Pending",
  failed: "Failed",
} as const satisfies Record<TransferFilter, string>;

const CHIP_CLASSES =
  "h-8 rounded-bf-sm border border-bf-line bg-bf-surface px-4 text-bf-label font-normal text-bf-ink data-[selected=true]:border-bf-ink data-[selected=true]:bg-bf-ink data-[selected=true]:text-bf-surface";

type TransferFilterChipsProps = {
  filter: TransferFilter;
  onChange: (filter: TransferFilter) => void;
};

const TransferFilterChips = ({ filter, onChange }: TransferFilterChipsProps) => (
  <div role="group" aria-label="Filter transactions" className="flex flex-wrap gap-2">
    {TRANSFER_FILTERS.map((id) => (
      <ToggleButton
        key={id}
        size="sm"
        isSelected={filter === id}
        onChange={() => onChange(id)}
        className={CHIP_CLASSES}
      >
        {FILTER_LABELS[id]}
      </ToggleButton>
    ))}
  </div>
);

export default TransferFilterChips;
