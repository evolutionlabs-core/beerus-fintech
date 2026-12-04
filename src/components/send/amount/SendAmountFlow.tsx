import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { parseAmountInput } from "#/lib/amount";
import { accountLookupQueryOptions, accountOverviewQueryOptions } from "#/lib/queries";
import type { TransferDetail } from "#/lib/types";

import RecipientNotFound from "./RecipientNotFound";
import SendAmountForm from "./SendAmountForm";
import SendReview from "./SendReview";
import SendSuccess from "./SendSuccess";

type FlowStep = { name: "form" } | { name: "review" } | { name: "done"; transfer: TransferDetail };

type SendAmountFlowProps = {
  accountNumber: string;
  bankCode: string;
};

const SendAmountFlow = ({ accountNumber, bankCode }: SendAmountFlowProps) => {
  const { data: recipient } = useSuspenseQuery(accountLookupQueryOptions(bankCode, accountNumber));
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);
  const [step, setStep] = useState<FlowStep>({ name: "form" });
  const [amountInput, setAmountInput] = useState("");
  const [narration, setNarration] = useState("");
  const navigate = useNavigate();

  if (!recipient) return <RecipientNotFound />;

  if (step.name === "done") return <SendSuccess transfer={step.transfer} />;

  const amount = parseAmountInput(amountInput) ?? 0n;
  const isOverBalance = amount > account.balance_minor;

  if (step.name === "review") {
    return (
      <SendReview
        recipient={recipient}
        amount={amount}
        balance={account.balance_minor}
        narration={narration.trim()}
        onEdit={() => setStep({ name: "form" })}
        onSent={(transfer) => {
          if (transfer.status === "succeeded") {
            setStep({ name: "done", transfer });
            return;
          }
          void navigate({
            to: "/transactions/$transaction_id",
            params: { transaction_id: transfer.id },
          });
        }}
      />
    );
  }

  return (
    <SendAmountForm
      recipient={recipient}
      amountInput={amountInput}
      onAmountChange={setAmountInput}
      narration={narration}
      onNarrationChange={setNarration}
      balance={account.balance_minor}
      isOverBalance={isOverBalance}
      canContinue={amount > 0n && !isOverBalance}
      onContinue={() => setStep({ name: "review" })}
    />
  );
};

export default SendAmountFlow;
