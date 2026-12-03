import { buttonVariants } from "@heroui/styles";
import { CheckIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { formatNaira } from "#/lib/format";
import type { TransferDetail } from "#/lib/types";

type SendSuccessProps = {
  transfer: TransferDetail;
};

const SendSuccess = ({ transfer }: SendSuccessProps) => (
  <div className="flex flex-col gap-6 pt-10">
    <div role="status" className="flex flex-col items-center gap-2 text-center">
      <span
        aria-hidden
        className="flex size-16 items-center justify-center rounded-bf-full bg-bf-credit-soft text-bf-credit"
      >
        <CheckIcon size={30} />
      </span>
      <p className="mt-2 text-bf-label font-normal text-bf-ink-muted">
        {transfer.status === "pending" ? "On its way" : "Sent"}
      </p>
      <p className="text-bf-display text-bf-ink tabular-nums">
        {formatNaira(transfer.amount_minor)}
      </p>
      <p className="text-bf-body text-bf-ink-muted">
        To {transfer.counterparty_name} · {transfer.counterparty_bank_name}
      </p>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <Link
        to="/transactions/$transaction_id"
        params={{ transaction_id: transfer.id }}
        className={buttonVariants({
          variant: "outline",
          size: "lg",
          fullWidth: true,
          className: "h-12",
        })}
      >
        View receipt
      </Link>
      <Link
        to="/home"
        className={buttonVariants({
          variant: "primary",
          size: "lg",
          fullWidth: true,
          className: "h-12",
        })}
      >
        Done
      </Link>
    </div>
  </div>
);

export default SendSuccess;
