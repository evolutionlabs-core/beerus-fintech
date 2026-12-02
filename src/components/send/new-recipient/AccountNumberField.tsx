import { Button, InputGroup, Label, TextField } from "@heroui/react";
import { ClipboardTextIcon } from "@phosphor-icons/react";

import { ACCOUNT_NUMBER_LENGTH, toAccountNumberInput } from "#/lib/send";

type AccountNumberFieldProps = {
  value: string;
  onChange: (value: string) => void;
  isInvalid: boolean;
};

const AccountNumberField = ({ value, onChange, isInvalid }: AccountNumberFieldProps) => {
  const pasteFromClipboard = (): void => {
    navigator.clipboard.readText().then(
      (text) => onChange(toAccountNumberInput(text)),
      () => undefined,
    );
  };

  return (
    <TextField
      value={value}
      onChange={(next) => onChange(toAccountNumberInput(next))}
      isInvalid={isInvalid}
      className="flex flex-col gap-2"
    >
      <Label className="text-bf-label text-bf-ink">Account number</Label>
      <InputGroup className="h-12">
        <InputGroup.Input
          inputMode="numeric"
          maxLength={ACCOUNT_NUMBER_LENGTH}
          placeholder="0123456789"
          className="text-base tracking-[0.04em] tabular-nums"
        />
        <InputGroup.Suffix className="pe-2">
          <Button
            size="sm"
            variant="ghost"
            onPress={pasteFromClipboard}
            className="h-8 gap-1.5 rounded-bf-sm bg-bf-surface-muted px-2.5 text-bf-meta font-medium text-bf-ink"
          >
            <ClipboardTextIcon size={14} aria-hidden />
            Paste
          </Button>
        </InputGroup.Suffix>
      </InputGroup>
    </TextField>
  );
};

export default AccountNumberField;
