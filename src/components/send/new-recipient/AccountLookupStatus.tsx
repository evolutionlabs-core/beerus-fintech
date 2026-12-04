import { Spinner } from "@heroui/react";
import { CheckCircleIcon } from "@phosphor-icons/react";

import type { Recipient } from "#/lib/types";

type AccountLookup =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "found"; recipient: Recipient }
  | { status: "not-found"; bankName: string }
  | { status: "unavailable"; bankName: string }
  | { status: "own-account" };

type AccountLookupStatusProps = {
  lookup: AccountLookup;
};

const AccountLookupStatus = ({ lookup }: AccountLookupStatusProps) => {
  if (lookup.status === "checking") {
    return (
      <p role="status" className="flex items-center gap-2 text-bf-meta text-bf-ink-muted">
        <Spinner size="sm" />
        Checking account…
      </p>
    );
  }

  if (lookup.status === "found") {
    return (
      <p
        role="status"
        className="flex items-center gap-2.5 rounded-bf-md bg-bf-credit-soft px-3.5 py-3 text-bf-button text-bf-credit"
      >
        <CheckCircleIcon size={20} aria-hidden />
        {lookup.recipient.counterparty_name}
      </p>
    );
  }

  if (lookup.status === "own-account") {
    return (
      <p role="alert" className="text-bf-meta text-bf-danger">
        You can't send money to yourself
      </p>
    );
  }

  if (lookup.status === "not-found") {
    return (
      <p role="alert" className="text-bf-meta text-bf-danger">
        No account with this number at {lookup.bankName}
      </p>
    );
  }

  if (lookup.status === "unavailable") {
    return (
      <p role="alert" className="text-bf-meta text-bf-danger">
        {lookup.bankName} isn't responding right now. Try again later.
      </p>
    );
  }

  return null;
};

export default AccountLookupStatus;
export type { AccountLookup };
