import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { ErrorBoundary, getErrorMessage } from "react-error-boundary";

import SectionError from "./SectionError";

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

type AsyncBoundaryProps = {
  fallback: ReactNode;
  errorTitle: string;
  isCompactError?: boolean;
  resetKeys?: unknown[];
  children: ReactNode;
};

const AsyncBoundary = ({
  fallback,
  errorTitle,
  isCompactError = false,
  resetKeys,
  children,
}: AsyncBoundaryProps) => (
  <QueryErrorResetBoundary>
    {({ reset }) => (
      <ErrorBoundary
        onReset={reset}
        resetKeys={resetKeys}
        fallbackRender={({ error, resetErrorBoundary }) => (
          <SectionError
            title={errorTitle}
            message={getErrorMessage(error) ?? FALLBACK_MESSAGE}
            onRetry={resetErrorBoundary}
            isCompact={isCompactError}
          />
        )}
      >
        <Suspense fallback={fallback}>{children}</Suspense>
      </ErrorBoundary>
    )}
  </QueryErrorResetBoundary>
);

export default AsyncBoundary;
