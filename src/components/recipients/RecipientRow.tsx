import { Avatar } from "@heroui/react";
import { CaretRightIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import type { Recipient } from "#/lib/types";
import { getInitials } from "#/lib/user";

type RecipientRowProps = {
  recipient: Recipient;
};

const RecipientRow = ({ recipient }: RecipientRowProps) => (
  <Link
    to="/send"
    className="flex items-center gap-3 rounded-bf-md bg-bf-surface-muted px-5 py-3.5 text-bf-ink transition-colors hover:bg-bf-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-brand-text"
  >
    <Avatar color="accent" variant="soft" aria-hidden>
      <Avatar.Fallback className="text-bf-meta font-semibold">
        {getInitials(recipient.counterparty_name)}
      </Avatar.Fallback>
    </Avatar>
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-bf-body">{recipient.counterparty_name}</span>
      <span className="text-bf-meta text-bf-ink-muted tabular-nums">
        {recipient.counterparty_account_number} · {recipient.counterparty_bank_name}
      </span>
    </span>
    <CaretRightIcon size={16} aria-hidden className="shrink-0 text-bf-ink-muted" />
  </Link>
);

export default RecipientRow;
