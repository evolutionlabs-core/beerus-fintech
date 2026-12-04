import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { parseAmountInput } from "#/lib/amount";
import { BANK_NAME } from "#/lib/data";
import { accountLookupQueryOptions, accountOverviewQueryOptions } from "#/lib/queries";
import { calculateCharges } from "#/lib/transfers";
import type { TransferDetail } from "#/lib/types";

import RecipientNotFound from "./RecipientNotFound";
import SendAmountForm from "./SendAmountForm";
import SendReview from "./SendReview";
import SendSuccess from "./SendSuccess";

type FlowStep = { name: "form" } | { name: "review" } | { name: "done"; transfer: TransferDetail };

type SendAmountFlowProps = {
  accountNumber: string;
  bankName: string;
};

const SendAmountFlow = ({ accountNumber, bankName }: SendAmountFlowProps) => {
  const { data: recipient } = useSuspenseQuery(accountLookupQueryOptions(bankName, accountNumber));
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);
  const [step, setStep] = useState<FlowStep>({ name: "form" });
  const [amountInput, setAmountInput] = useState("");
  const [narration, setNarration] = useState("");

  if (!recipient) return <RecipientNotFound />;

  if (step.name === "done") return <SendSuccess transfer={step.transfer} />;

  const amount = parseAmountInput(amountInput) ?? 0n;
  const charges = calculateCharges(amount, recipient.counterparty_bank_name === BANK_NAME);
  const isOverBalance = charges.total > account.balance_minor;

  if (step.name === "review") {
    return (
      <SendReview
        recipient={recipient}
        amount={amount}
        charges={charges}
        narration={narration.trim()}
        onEdit={() => setStep({ name: "form" })}
        onSent={(transfer) => setStep({ name: "done", transfer })}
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
      charges={charges}
      isOverBalance={isOverBalance}
      canContinue={amount > 0n && !isOverBalance}
      onContinue={() => setStep({ name: "review" })}
    />
  );
};

export default SendAmountFlow;
