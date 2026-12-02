import { buttonVariants } from "@heroui/styles";
import { ArrowsDownUpIcon, HouseIcon, SignpostIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

const DefaultNotFoundComponent = () => (
  <div className="flex min-h-[70dvh] w-full items-center justify-center bg-bf-surface px-4 py-10">
    <div className="flex w-full max-w-120 flex-col items-center gap-3 rounded-bf-lg bg-bf-surface-muted px-6 py-12 text-center">
      <span
        aria-hidden
        className="flex size-14 items-center justify-center rounded-bf-full bg-bf-brand-soft text-bf-brand-text"
      >
        <SignpostIcon size={26} />
      </span>
      <p className="mt-1 text-bf-meta font-medium text-bf-ink-muted tabular-nums">Error 404</p>
      <h1 className="text-bf-page-title text-bf-ink">Page not found</h1>
      <p className="max-w-90 text-bf-body text-bf-ink-muted">
        This page doesn't exist or has moved. Check the link, or go back to your account.
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <Link to="/home" replace className={buttonVariants({ variant: "primary" })}>
          <HouseIcon size={16} aria-hidden />
          Go to Home
        </Link>
        <Link to="/transactions" className={buttonVariants({ variant: "outline" })}>
          <ArrowsDownUpIcon size={16} aria-hidden />
          View transactions
        </Link>
      </div>
    </div>
  </div>
);

export default DefaultNotFoundComponent;
