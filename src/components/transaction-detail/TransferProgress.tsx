import SectionHeader from "#/components/SectionHeader";
import { getTransferProgress } from "#/lib/transfers";
import type { TransferDetail } from "#/lib/types";

import ProgressStepItem from "./ProgressStepItem";

type TransferProgressProps = {
  transfer: TransferDetail;
};

const TransferProgress = ({ transfer }: TransferProgressProps) => {
  const steps = getTransferProgress(transfer);

  return (
    <section aria-labelledby="progress-heading" className="flex flex-col gap-3">
      <SectionHeader headingId="progress-heading" title="Progress" />
      <ol className="flex flex-col rounded-bf-lg bg-bf-surface-muted p-6">
        {steps.map((step, index) => (
          <ProgressStepItem key={step.title} step={step} isLast={index === steps.length - 1} />
        ))}
      </ol>
    </section>
  );
};

export default TransferProgress;
