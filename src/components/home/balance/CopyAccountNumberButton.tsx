import { Button } from "@heroui/react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";

import { useCopyToClipboard } from "#/hooks/useCopyToClipboard";

type CopyAccountNumberButtonProps = {
  accountNumber: string;
};

const CopyAccountNumberButton = ({ accountNumber }: CopyAccountNumberButtonProps) => {
  const { isCopied, copy } = useCopyToClipboard();

  return (
    <Button
      size="sm"
      variant="ghost"
      onPress={() => copy(accountNumber)}
      aria-label={isCopied ? "Account number copied" : `Copy account number ${accountNumber}`}
      className="h-7 gap-1.5 rounded-bf-sm bg-bf-on-brand/10 px-2.5 text-bf-meta tracking-[0.02em] text-bf-on-brand tabular-nums hover:bg-bf-on-brand/15"
    >
      {accountNumber}
      {isCopied ? <CheckIcon size={14} aria-hidden /> : <CopyIcon size={14} aria-hidden />}
    </Button>
  );
};

export default CopyAccountNumberButton;
