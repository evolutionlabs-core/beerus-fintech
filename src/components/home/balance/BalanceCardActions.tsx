import { ArrowUpRightIcon, PlusIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

const ACTION_BASE =
  "inline-flex h-10 items-center gap-2 rounded-bf-md px-5 text-bf-button transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-on-brand";

type BalanceCardActionsProps = {
  canSend: boolean;
};

const BalanceCardActions = ({ canSend }: BalanceCardActionsProps) => (
  <div className="relative flex flex-wrap gap-2">
    {canSend ? (
      <Link
        to="/send"
        className={`${ACTION_BASE} bg-bf-on-brand text-bf-brand hover:bg-bf-on-brand/90`}
      >
        <ArrowUpRightIcon size={16} aria-hidden />
        Send
      </Link>
    ) : (
      <span
        aria-disabled="true"
        className={`${ACTION_BASE} border border-bf-on-brand-muted/35 text-bf-on-brand-muted`}
      >
        <ArrowUpRightIcon size={16} aria-hidden />
        Send
      </span>
    )}
    <Link
      to="/home/add-money"
      className={`${ACTION_BASE} border border-bf-on-brand-muted/60 text-bf-on-brand hover:bg-bf-on-brand/10`}
    >
      <PlusIcon size={16} aria-hidden />
      Add money
    </Link>
  </div>
);

export default BalanceCardActions;
