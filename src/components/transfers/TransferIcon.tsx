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

const SIZES = {
  md: { box: "size-10", icon: 18 },
  lg: { box: "size-14", icon: 24 },
} as const;

type TransferIconProps = {
  direction: Direction;
  size?: keyof typeof SIZES;
};

const TransferIcon = ({ direction, size = "md" }: TransferIconProps) => {
  const DirectionIcon = ICONS[direction];
  const { box, icon } = SIZES[size];

  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-bf-full ${box} ${TONES[direction]}`}
    >
      <DirectionIcon size={icon} />
    </span>
  );
};

export default TransferIcon;
