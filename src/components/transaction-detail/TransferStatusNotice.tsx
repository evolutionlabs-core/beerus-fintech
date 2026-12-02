import { ArrowCounterClockwiseIcon, ClockIcon } from "@phosphor-icons/react";

import StatusNotice from "#/components/StatusNotice";
import { formatNaira } from "#/lib/format";
import { getTotalDebited } from "#/lib/transfers";
import type { TransferDetail } from "#/lib/types";

type TransferStatusNoticeProps = {
  transfer: TransferDetail;
};

const TransferStatusNotice = ({ transfer }: TransferStatusNoticeProps) => {
  if (transfer.direction !== "out") return null;

  if (transfer.status === "pending") {
    return (
      <StatusNotice tone="pending" icon={ClockIcon}>
        {transfer.counterparty_bank_name} hasn't confirmed yet. If it fails, your money comes back
        automatically.
      </StatusNotice>
    );
  }

  if (transfer.status === "failed") {
    return (
      <StatusNotice tone="neutral" icon={ArrowCounterClockwiseIcon}>
        {formatNaira(getTotalDebited(transfer))} was refunded to your account.
      </StatusNotice>
    );
  }

  return null;
};

export default TransferStatusNotice;
