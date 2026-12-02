import { Chip } from "@heroui/react";

import type { Transfer } from "#/db/schema";

type Status = Transfer["status"];

const STATUS_CHIPS = {
  pending: { label: "Pending", color: "warning" },
  failed: { label: "Failed", color: "danger" },
} as const satisfies Record<
  Exclude<Status, "succeeded">,
  { label: string; color: "warning" | "danger" }
>;

type TransferStatusChipProps = {
  status: Status;
};

const TransferStatusChip = ({ status }: TransferStatusChipProps) => {
  if (status === "succeeded") return null;

  const { label, color } = STATUS_CHIPS[status];

  return (
    <Chip color={color} variant="soft" size="sm" className="rounded-bf-sm px-2 text-bf-badge">
      {label}
    </Chip>
  );
};

export default TransferStatusChip;
