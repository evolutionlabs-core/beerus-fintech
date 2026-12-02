import { ArrowDownLeftIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";

import type { Transfer } from "#/db/schema";

type Direction = Transfer["direction"];

const ICONS = { in: ArrowDownLeftIcon, out: ArrowUpRightIcon } as const satisfies Record<
  Direction,
  Icon
>;

const TONES = {
  in: "bg-bf-credit-soft text-bf-credit",
  out: "bg-bf-surface text-bf-ink",
} as const satisfies Record<Direction, string>;

type TransferIconProps = {
  direction: Direction;
};

const TransferIcon = ({ direction }: TransferIconProps) => {
  const DirectionIcon = ICONS[direction];

  return (
    <span
      aria-hidden
      className={`flex size-10 shrink-0 items-center justify-center rounded-bf-full ${TONES[direction]}`}
    >
      <DirectionIcon size={18} />
    </span>
  );
};

export default TransferIcon;
