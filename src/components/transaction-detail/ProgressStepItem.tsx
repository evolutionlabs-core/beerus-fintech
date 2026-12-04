import { CheckIcon, XIcon } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";

import type { ProgressStep, ProgressStepState } from "#/lib/transfers";

const MARKERS = {
  done: "bg-bf-credit text-bf-surface",
  failed: "bg-bf-danger text-bf-surface",
  current: "border-2 border-bf-pending bg-bf-surface",
  upcoming: "border-2 border-bf-line bg-bf-surface",
} as const satisfies Record<ProgressStepState, string>;

const MARKER_ICONS: Partial<Record<ProgressStepState, Icon>> = {
  done: CheckIcon,
  failed: XIcon,
};

const STATE_LABELS = {
  done: "Completed",
  failed: "Failed",
  current: "In progress",
  upcoming: "Not started",
} as const satisfies Record<ProgressStepState, string>;

type ProgressStepItemProps = {
  step: ProgressStep;
  isLast: boolean;
};

const ProgressStepItem = ({ step, isLast }: ProgressStepItemProps) => {
  const MarkerIcon = MARKER_ICONS[step.state];

  return (
    <li className="flex gap-3.5">
      <span className="flex flex-col items-center">
        <span
          aria-hidden
          className={`flex size-5 shrink-0 items-center justify-center rounded-bf-full ${MARKERS[step.state]}`}
        >
          {MarkerIcon && <MarkerIcon size={12} weight="bold" />}
        </span>
        {!isLast && (
          <span
            aria-hidden
            className={`min-h-6 w-0.5 flex-1 ${step.state === "done" ? "bg-bf-credit" : "bg-bf-line"}`}
          />
        )}
      </span>
      <span className={`flex flex-col ${isLast ? "" : "pb-4"}`}>
        <span
          className={`text-bf-button ${step.state === "upcoming" ? "text-bf-ink-muted" : "text-bf-ink"}`}
        >
          {step.title}
        </span>
        {step.detail && <span className="text-bf-meta text-bf-ink-muted">{step.detail}</span>}
        <span className="sr-only">{STATE_LABELS[step.state]}</span>
      </span>
    </li>
  );
};

export default ProgressStepItem;
