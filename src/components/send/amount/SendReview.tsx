import { Button } from "@heroui/react";
import { CaretLeftIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import DetailList from "#/components/DetailList";
import DetailRow from "#/components/DetailRow";
import { createTransfer } from "#/lib/api";
import { formatNaira } from "#/lib/format";
import type { TransferCharges } from "#/lib/transfers";
import type { Recipient, TransferDetail } from "#/lib/types";

import PinDialog from "./pin/PinDialog";

type SendReviewProps = {
  recipient: Recipient;
  amount: bigint;
  charges: TransferCharges;
  narration: string;
  onEdit: () => void;
  onSent: (transfer: TransferDetail) => void;
};

const SendReview = ({ recipient, amount, charges, narration, onEdit, onSent }: SendReviewProps) => {
  const [isPinOpen, setIsPinOpen] = useState(false);
  const queryClient = useQueryClient();

  const send = useMutation({
    mutationFn: createTransfer,
    onSuccess: (transfer) => {
      queryClient.invalidateQueries({ queryKey: ["transfers"] });
      queryClient.invalidateQueries({ queryKey: ["account"] });
      queryClient.invalidateQueries({ queryKey: ["recipients"] });
      onSent(transfer);
    },
  });

  const confirm = (): void => {
    setIsPinOpen(false);
    send.mutate({ recipient, amount_minor: amount, narration });
  };

  return (
    <div className="flex flex-col gap-6">
      <Button
        variant="ghost"
        onPress={onEdit}
        isDisabled={send.isPending}
        className="h-auto gap-1.5 self-start px-0 text-bf-label font-normal text-bf-ink-muted hover:bg-transparent hover:text-bf-ink"
      >
        <CaretLeftIcon size={16} aria-hidden />
        Edit amount
      </Button>

      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-bf-label font-normal text-bf-ink-muted">You're sending</span>
        <span className="text-bf-display text-bf-ink tabular-nums">{formatNaira(amount)}</span>
        <span className="text-bf-body text-bf-ink-muted">to {recipient.counterparty_name}</span>
      </div>

      <DetailList>
        <DetailRow label="Account">
          {recipient.counterparty_account_number} · {recipient.counterparty_bank_name}
        </DetailRow>
        <DetailRow label="Fee">{formatNaira(charges.fee)}</DetailRow>
        <DetailRow label="Stamp duty">{formatNaira(charges.stampDuty)}</DetailRow>
        <DetailRow label="Narration">{narration || "None"}</DetailRow>
        <DetailRow label="Total" isTotal>
          {formatNaira(charges.total)}
        </DetailRow>
      </DetailList>

      <Button
        size="lg"
        fullWidth
        isPending={send.isPending}
        onPress={() => setIsPinOpen(true)}
        className="h-12"
      >
        {send.isPending ? "Sending…" : `Send ${formatNaira(charges.total)}`}
      </Button>

      {send.isError && (
        <p role="alert" className="text-center text-bf-meta text-bf-danger">
          We couldn't send this transfer. Your money hasn't left your account. Try again.
        </p>
      )}

      {isPinOpen && <PinDialog onClose={() => setIsPinOpen(false)} onVerified={confirm} />}
    </div>
  );
};

export default SendReview;
