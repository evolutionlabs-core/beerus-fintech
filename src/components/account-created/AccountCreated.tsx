import { buttonVariants } from "@heroui/styles";
import { CheckIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import type { CreatedAccount } from "#/lib/types";

import AccountDetailsCard from "./AccountDetailsCard";

type AccountCreatedProps = {
  account: CreatedAccount;
};

const AccountCreated = ({ account }: AccountCreatedProps) => {
  const firstName = account.name.trim().split(/\s+/)[0];

  return (
    <>
      <div role="status" className="flex flex-col items-center gap-2 text-center">
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-bf-full bg-bf-credit-soft text-bf-credit"
        >
          <CheckIcon size={28} />
        </span>
        <h1 className="mt-2 text-[28px] leading-9 font-normal tracking-[-0.01em] text-bf-ink">
          Your account is ready
        </h1>
        <p className="text-bf-body text-bf-ink-muted">Welcome, {firstName}</p>
      </div>

      <AccountDetailsCard account={account} />

      <p className="text-center text-bf-label font-normal text-bf-ink-muted">
        Share these details to get paid from any bank.
      </p>

      <div className="flex flex-col gap-2">
        <Link
          to="/home/add-money"
          className={buttonVariants({
            variant: "primary",
            size: "lg",
            fullWidth: true,
            className: "h-12",
          })}
        >
          Add money
        </Link>
        <Link
          to="/home"
          className={buttonVariants({
            variant: "outline",
            size: "lg",
            fullWidth: true,
            className: "h-12",
          })}
        >
          Go to Home
        </Link>
      </div>
    </>
  );
};

export default AccountCreated;
