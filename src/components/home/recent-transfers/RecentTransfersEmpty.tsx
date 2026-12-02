import { buttonVariants } from "@heroui/styles";
import { ArrowsDownUpIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

const RecentTransfersEmpty = () => (
  <div className="flex flex-col items-center gap-3 rounded-bf-lg bg-bf-surface-muted px-6 py-12 text-center">
    <span
      aria-hidden
      className="flex size-12 items-center justify-center rounded-bf-full bg-bf-surface text-bf-ink-muted"
    >
      <ArrowsDownUpIcon size={22} />
    </span>
    <p className="text-bf-button text-bf-ink">No transactions yet</p>
    <p className="text-bf-label font-normal text-bf-ink-muted">Add money to get started.</p>
    <Link
      to="/home/add-money"
      className={buttonVariants({ variant: "primary", className: "mt-1" })}
    >
      Add money
    </Link>
  </div>
);

export default RecentTransfersEmpty;
