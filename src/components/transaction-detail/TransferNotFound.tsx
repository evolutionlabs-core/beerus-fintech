import { buttonVariants } from "@heroui/styles";
import { Link } from "@tanstack/react-router";

const TransferNotFound = () => (
  <div className="flex flex-col items-center gap-3 rounded-bf-lg bg-bf-surface-muted px-6 py-12 text-center">
    <h1 className="text-bf-section-title text-bf-ink">Transaction not found</h1>
    <p className="text-bf-label font-normal text-bf-ink-muted">
      It may have been removed, or the link is wrong.
    </p>
    <Link to="/transactions" className={buttonVariants({ variant: "outline", className: "mt-1" })}>
      Back to transactions
    </Link>
  </div>
);

export default TransferNotFound;
