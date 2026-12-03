import { ArrowDownLeftIcon } from "@phosphor-icons/react";

const LatestMoneyInEmpty = () => (
  <div className="flex items-center gap-3 rounded-bf-md bg-bf-surface-muted p-4 md:px-6">
    <span
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center rounded-bf-full bg-bf-surface text-bf-ink-muted"
    >
      <ArrowDownLeftIcon size={18} />
    </span>
    <div className="flex min-w-0 flex-col">
      <span className="text-bf-body text-bf-ink">No money in yet</span>
      <span className="text-bf-meta text-bf-ink-muted">
        Your first transfer will show up here as soon as it lands.
      </span>
    </div>
  </div>
);

export default LatestMoneyInEmpty;
