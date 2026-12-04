import { Avatar } from "@heroui/react";
import { Link } from "@tanstack/react-router";

import type { Recipient } from "#/lib/types";
import { getInitials } from "#/lib/user";

type RecipientCardProps = {
  recipient: Recipient;
};

const RecipientCard = ({ recipient }: RecipientCardProps) => (
  <div className="flex items-center gap-3.5 rounded-bf-lg bg-bf-surface-muted px-5 py-4">
    <Avatar color="accent" variant="soft" aria-hidden className="size-11">
      <Avatar.Fallback className="text-bf-label font-semibold">
        {getInitials(recipient.counterparty_name)}
      </Avatar.Fallback>
    </Avatar>
    <div className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-bf-button text-bf-ink">{recipient.counterparty_name}</span>
      <span className="text-bf-meta text-bf-ink-muted tabular-nums">
        {recipient.counterparty_account_number} · {recipient.counterparty_bank_name}
      </span>
    </div>
    <Link
      to="/send"
      className="rounded-bf-sm text-bf-label text-bf-brand-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-brand-text"
    >
      Change
    </Link>
  </div>
);

export default RecipientCard;
