import { Button } from "@heroui/react";
import { CaretLeftIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import DetailList from "#/components/DetailList";
import DetailRow from "#/components/DetailRow";
import { formatNaira } from "#/lib/format";
import { chargesQueryOptions, transferQueryOptions } from "#/lib/queries";
import { sendMoney } from "#/lib/send.functions";
import type { Recipient, TransferDetail } from "#/lib/types";

import PinDialog from "./pin/PinDialog";

type SendReviewProps = {
  recipient: Recipient;
  amount: bigint;
  balance: bigint;
  narration: string;
  onEdit: () => void;
  onSent: (transfer: TransferDetail) => void;
};

const SLOW_SEND_MS = 4000;

const formatCharge = (value: bigint | undefined): string =>
  value === undefined ? "…" : formatNaira(value);

const SendReview = ({ recipient, amount, balance, narration, onEdit, onSent }: SendReviewProps) => {
  const [isPinOpen, setIsPinOpen] = useState(false);
  const [transferId] = useState(() => crypto.randomUUID());
  const [isSlow, setIsSlow] = useState(false);
  const queryClient = useQueryClient();
  const transfer = {
    bankCode: recipient.counterparty_bank_code,
    accountNumber: recipient.counterparty_account_number,
    amountMinor: amount,
  };
  const { data: charges, isError: isChargesError } = useQuery(chargesQueryOptions(transfer));
  const isOverBalance = charges !== undefined && charges.total > balance;

  const send = useMutation({
    mutationFn: (pin: string) => sendMoney({ data: { ...transfer, transferId, narration, pin } }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["transfers"] });
      void queryClient.invalidateQueries({ queryKey: ["account"] });
      void queryClient.invalidateQueries({ queryKey: ["recipients"] });
    },
    onSuccess: (transfer) => {
      queryClient.setQueryData(transferQueryOptions(transfer.id).queryKey, transfer);
    },
  });

  useEffect(() => {
    if (!send.isPending) return;
    const timer = setTimeout(() => {
      setIsSlow(true);
      void queryClient.invalidateQueries({ queryKey: ["transfers"] });
      void queryClient.invalidateQueries({ queryKey: ["account"] });
    }, SLOW_SEND_MS);
    return () => {
      clearTimeout(timer);
      setIsSlow(false);
    };
  }, [send.isPending, queryClient]);

  const confirm = (pin: string): void => {
    setIsPinOpen(false);
    send.mutate(pin, { onSuccess: onSent });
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
        <DetailRow label="Fee (incl. VAT)">{formatCharge(charges?.fee)}</DetailRow>
        <DetailRow label="Stamp duty">{formatCharge(charges?.stampDuty)}</DetailRow>
        <DetailRow label="Narration">{narration || "None"}</DetailRow>
        <DetailRow label="Total" isTotal>
          {formatCharge(charges?.total)}
        </DetailRow>
      </DetailList>

      <Button
        size="lg"
        fullWidth
        isPending={send.isPending}
        isDisabled={!charges || isOverBalance}
        onPress={() => setIsPinOpen(true)}
        className="h-12"
      >
        {send.isPending ? "Sending…" : `Send ${formatCharge(charges?.total)}`}
      </Button>

      {send.isPending && isSlow && (
        <p role="status" className="text-center text-bf-meta text-bf-ink-muted">
          The bank is taking longer than usual to answer. We're still waiting, and your money won't
          be sent twice. You can leave this page and find the transfer in{" "}
          <Link to="/transactions" className="text-bf-ink underline">
            Transactions
          </Link>
          .
        </p>
      )}

      {isChargesError && (
        <p role="alert" className="text-center text-bf-meta text-bf-danger">
          We couldn't get the fee for this transfer. Go back and try again.
        </p>
      )}

      {isOverBalance && (
        <p role="alert" className="text-center text-bf-meta text-bf-danger">
          With fees, this is more than your available balance.
        </p>
      )}

      {send.isError && (
        <p role="alert" className="text-center text-bf-meta text-bf-danger">
          {send.error.message}
        </p>
      )}

      {isPinOpen && <PinDialog onClose={() => setIsPinOpen(false)} onVerified={confirm} />}
    </div>
  );
};

export default SendReview;
