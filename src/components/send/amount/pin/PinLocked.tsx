import { buttonVariants } from "@heroui/styles";
import { LockIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

const PinLocked = () => (
  <div role="alert" className="flex flex-col items-center gap-3 py-4 text-center">
    <span
      aria-hidden
      className="flex size-14 items-center justify-center rounded-bf-full bg-bf-danger-soft text-bf-danger"
    >
      <LockIcon size={26} />
    </span>
    <p className="text-bf-section-title text-bf-ink">PIN locked</p>
    <p className="text-bf-label font-normal text-bf-ink-muted">
      Too many wrong tries. Reset your PIN to send money again.
    </p>
    <Link to="/settings" className={buttonVariants({ variant: "outline", className: "mt-1" })}>
      Reset PIN
    </Link>
  </div>
);

export default PinLocked;
