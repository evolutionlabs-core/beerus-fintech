import { Button } from "@heroui/react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";

import { useCopyToClipboard } from "#/hooks/useCopyToClipboard";

type CopyValueButtonProps = {
  value: string;
  valueName: string;
  isIconOnly?: boolean;
};

const CopyValueButton = ({ value, valueName, isIconOnly = false }: CopyValueButtonProps) => {
  const { isCopied, copy } = useCopyToClipboard();
  const Icon = isCopied ? CheckIcon : CopyIcon;

  return (
    <Button
      size="sm"
      variant={isIconOnly ? "ghost" : "outline"}
      isIconOnly={isIconOnly}
      onPress={() => copy(value)}
      aria-label={isCopied ? `${valueName} copied` : `Copy ${valueName}`}
      className={isIconOnly ? "shrink-0 text-bf-ink-muted" : "shrink-0 bg-bf-surface"}
    >
      <Icon size={16} aria-hidden />
      {!isIconOnly && (isCopied ? "Copied" : "Copy")}
    </Button>
  );
};

export default CopyValueButton;
