import { Button } from "@heroui/react";
import { BackspaceIcon } from "@phosphor-icons/react";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

const KEY_CLASSES =
  "h-14 w-full rounded-bf-md bg-bf-surface-muted text-[22px] font-medium text-bf-ink hover:bg-bf-surface-hover";

type PinKeypadProps = {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  isDisabled: boolean;
};

const PinKeypad = ({ onDigit, onDelete, isDisabled }: PinKeypadProps) => (
  <div className="mx-auto grid w-full max-w-80 grid-cols-3 gap-2">
    {DIGITS.map((digit) => (
      <Button
        key={digit}
        variant="ghost"
        isDisabled={isDisabled}
        onPress={() => onDigit(digit)}
        className={KEY_CLASSES}
      >
        {digit}
      </Button>
    ))}
    <span aria-hidden />
    <Button
      variant="ghost"
      isDisabled={isDisabled}
      onPress={() => onDigit("0")}
      className={KEY_CLASSES}
    >
      0
    </Button>
    <Button
      variant="ghost"
      isIconOnly
      aria-label="Delete"
      isDisabled={isDisabled}
      onPress={onDelete}
      className={KEY_CLASSES}
    >
      <BackspaceIcon size={24} aria-hidden />
    </Button>
  </div>
);

export default PinKeypad;
