import { Button } from "@heroui/react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";

import { useCopyToClipboard } from "#/hooks/useCopyToClipboard";

type CopyValueButtonProps = {
  value: string;
  valueName: string;
};

const CopyValueButton = ({ value, valueName }: CopyValueButtonProps) => {
  const { isCopied, copy } = useCopyToClipboard();

  return (
    <Button
      size="sm"
      variant="outline"
      onPress={() => copy(value)}
      aria-label={isCopied ? `${valueName} copied` : `Copy ${valueName}`}
      className="shrink-0 bg-bf-surface"
    >
      {isCopied ? <CheckIcon size={16} aria-hidden /> : <CopyIcon size={16} aria-hidden />}
      {isCopied ? "Copied" : "Copy"}
    </Button>
  );
};

export default CopyValueButton;
