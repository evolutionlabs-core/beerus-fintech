import { Chip } from "@heroui/react";

import type { Transfer } from "#/db/schema";

type Status = Transfer["status"];

const STATUS_CHIPS = {
  succeeded: { label: "Successful", color: "success" },
  pending: { label: "Pending", color: "warning" },
  failed: { label: "Failed", color: "danger" },
} as const satisfies Record<Status, { label: string; color: "success" | "warning" | "danger" }>;

type TransferStatusChipProps = {
  status: Status;
  showSuccess?: boolean;
};

const TransferStatusChip = ({ status, showSuccess = false }: TransferStatusChipProps) => {
  if (status === "succeeded" && !showSuccess) return null;

  const { label, color } = STATUS_CHIPS[status];

  return (
    <Chip color={color} variant="soft" size="sm" className="rounded-bf-sm px-2 text-bf-badge">
      {label}
    </Chip>
  );
};

export default TransferStatusChip;
