import { Button } from "@heroui/react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

const COPIED_RESET_MS = 2000;

type CopyAccountNumberButtonProps = {
  accountNumber: string;
};

const CopyAccountNumberButton = ({ accountNumber }: CopyAccountNumberButtonProps) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timeout = window.setTimeout(() => setIsCopied(false), COPIED_RESET_MS);
    return () => window.clearTimeout(timeout);
  }, [isCopied]);

  const copyAccountNumber = (): void => {
    navigator.clipboard.writeText(accountNumber).then(
      () => setIsCopied(true),
      () => setIsCopied(false),
    );
  };

  return (
    <Button
      size="sm"
      variant="ghost"
      onPress={copyAccountNumber}
      aria-label={isCopied ? "Account number copied" : `Copy account number ${accountNumber}`}
      className="h-7 gap-1.5 rounded-bf-sm bg-bf-on-brand/10 px-2.5 text-bf-meta tracking-[0.02em] text-bf-on-brand tabular-nums hover:bg-bf-on-brand/15"
    >
      {accountNumber}
      {isCopied ? <CheckIcon size={14} aria-hidden /> : <CopyIcon size={14} aria-hidden />}
    </Button>
  );
};

export default CopyAccountNumberButton;
