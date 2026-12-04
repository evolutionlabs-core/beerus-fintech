import { Button } from "@heroui/react";
import { ArrowClockwiseIcon, WarningCircleIcon } from "@phosphor-icons/react";

type SectionErrorProps = {
  title: string;
  message: string;
  onRetry: () => void;
  isCompact?: boolean;
};

const SectionError = ({ title, message, onRetry, isCompact = false }: SectionErrorProps) => {
  if (isCompact) {
    return (
      <p role="alert" className="flex flex-wrap items-center gap-1.5 text-bf-meta text-bf-danger">
        <WarningCircleIcon size={16} aria-hidden />
        {title}
        <Button
          size="sm"
          variant="ghost"
          onPress={onRetry}
          className="h-auto px-1 text-bf-meta font-medium text-bf-brand-text hover:bg-transparent hover:underline"
        >
          Retry
        </Button>
      </p>
    );
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-2 rounded-bf-lg bg-bf-surface-muted px-6 py-8 text-center"
    >
      <span
        aria-hidden
        className="flex size-10 items-center justify-center rounded-bf-full bg-bf-danger-soft text-bf-danger"
      >
        <WarningCircleIcon size={20} />
      </span>
      <p className="text-bf-button text-bf-ink">{title}</p>
      <p className="text-bf-meta break-words text-bf-ink-muted">{message}</p>
      <Button size="sm" variant="outline" onPress={onRetry} className="mt-1 bg-bf-surface">
        <ArrowClockwiseIcon size={14} aria-hidden />
        Retry
      </Button>
    </div>
  );
};

export default SectionError;
