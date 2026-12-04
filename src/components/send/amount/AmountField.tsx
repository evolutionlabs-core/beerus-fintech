import { Description, FieldError, InputGroup, Label, TextField } from "@heroui/react";

import { formatAmountInput, sanitizeAmountInput } from "#/lib/amount";
import { formatNaira } from "#/lib/format";

import QuickAmounts from "./QuickAmounts";

type AmountFieldProps = {
  value: string;
  onChange: (value: string) => void;
  balance: bigint;
  isOverBalance: boolean;
};

const AmountField = ({ value, onChange, balance, isOverBalance }: AmountFieldProps) => (
  <TextField
    value={formatAmountInput(value)}
    onChange={(next) => onChange(sanitizeAmountInput(next))}
    isInvalid={isOverBalance}
    className="flex flex-col gap-2"
  >
    <Label className="text-bf-label text-bf-ink">Amount</Label>
    <InputGroup className="h-16">
      <InputGroup.Prefix className="ps-4.5 text-[28px] font-medium text-bf-ink-muted">
        ₦
      </InputGroup.Prefix>
      <InputGroup.Input
        inputMode="decimal"
        placeholder="0.00"
        className="ps-3 text-[28px] font-medium tabular-nums"
      />
    </InputGroup>
    <QuickAmounts onPick={onChange} />
    <Description className="text-bf-meta text-bf-ink-muted tabular-nums">
      {formatNaira(balance)} available · Fees show on the next step
    </Description>
    <FieldError className="text-bf-meta text-bf-danger">
      That's more than your available balance
    </FieldError>
  </TextField>
);

export default AmountField;
