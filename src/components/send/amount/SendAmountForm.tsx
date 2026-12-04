import { Button } from "@heroui/react";

import BackLink from "#/components/BackLink";
import type { TransferCharges } from "#/lib/transfers";
import type { Recipient } from "#/lib/types";

import AmountField from "./AmountField";
import NarrationField from "./NarrationField";
import RecipientCard from "./RecipientCard";

type SendAmountFormProps = {
  recipient: Recipient;
  amountInput: string;
  onAmountChange: (value: string) => void;
  narration: string;
  onNarrationChange: (value: string) => void;
  balance: bigint;
  charges: TransferCharges;
  isOverBalance: boolean;
  canContinue: boolean;
  onContinue: () => void;
};

const SendAmountForm = ({
  recipient,
  amountInput,
  onAmountChange,
  narration,
  onNarrationChange,
  balance,
  charges,
  isOverBalance,
  canContinue,
  onContinue,
}: SendAmountFormProps) => (
  <div className="flex flex-col gap-6">
    <BackLink to="/send" label="Send money" />
    <RecipientCard recipient={recipient} />
    <AmountField
      value={amountInput}
      onChange={onAmountChange}
      balance={balance}
      charges={charges}
      isOverBalance={isOverBalance}
    />
    <NarrationField value={narration} onChange={onNarrationChange} />
    <Button size="lg" fullWidth isDisabled={!canContinue} onPress={onContinue} className="h-12">
      Continue
    </Button>
  </div>
);

export default SendAmountForm;
