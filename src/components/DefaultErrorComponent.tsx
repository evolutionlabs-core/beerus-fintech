import { Button } from "@heroui/react";
import { ArrowClockwiseIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";

const FALLBACK_MESSAGE = "An unexpected error occurred.";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message ? error.message : FALLBACK_MESSAGE;

const DefaultErrorComponent = ({ error, reset }: ErrorComponentProps) => {
  const router = useRouter();
  const queryErrorResetBoundary = useQueryErrorResetBoundary();

  useEffect(() => {
    queryErrorResetBoundary.reset();
  }, [queryErrorResetBoundary]);

  const retry = (): void => {
    reset();
    void router.invalidate();
  };

  return (
    <div
      role="alert"
      className="mx-auto flex w-full max-w-140 flex-col items-center gap-3 rounded-bf-lg bg-bf-surface-muted px-6 py-12 text-center"
    >
      <span
        aria-hidden
        className="flex size-12 items-center justify-center rounded-bf-full bg-bf-danger-soft text-bf-danger"
      >
        <WarningCircleIcon size={24} />
      </span>
      <h1 className="text-bf-section-title text-bf-ink">Something went wrong</h1>
      <p className="text-bf-label font-normal break-words text-bf-ink-muted">
        {getErrorMessage(error)}
      </p>
      <Button onPress={retry} className="mt-1">
        <ArrowClockwiseIcon size={16} aria-hidden />
        Retry
      </Button>
    </div>
  );
};

export default DefaultErrorComponent;
