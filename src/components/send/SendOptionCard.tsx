import { Chip } from "@heroui/react";
import { CaretRightIcon } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import type { SendNetwork } from "#/lib/send";

type SendOptionCardProps = {
  network: SendNetwork;
  icon: Icon;
  title: string;
  description: string;
  badge?: string;
};

const SendOptionCard = ({
  network,
  icon: OptionIcon,
  title,
  description,
  badge,
}: SendOptionCardProps) => (
  <Link
    to="/send"
    search={{ newRecipient: network }}
    className="flex cursor-pointer flex-col gap-2.5 rounded-bf-lg bg-bf-surface-muted p-3.5 text-bf-ink transition-colors hover:bg-bf-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-brand-text md:flex-row md:items-center md:gap-4 md:px-6 md:py-5"
  >
    <span className="flex items-center justify-between md:contents">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-bf-md bg-bf-brand-soft text-bf-brand-text md:size-11"
      >
        <OptionIcon size={20} />
      </span>
      {badge && (
        <Chip
          color="success"
          variant="soft"
          size="sm"
          className="rounded-bf-sm px-2 text-bf-badge md:order-3"
        >
          {badge}
        </Chip>
      )}
    </span>
    <span className="flex min-w-0 flex-1 flex-col md:order-2">
      <span className="text-bf-label md:text-bf-button">{title}</span>
      <span className="hidden text-bf-meta text-bf-ink-muted md:block">{description}</span>
    </span>
    <CaretRightIcon
      size={16}
      aria-hidden
      className="hidden shrink-0 text-bf-ink-muted md:order-4 md:block"
    />
  </Link>
);

export default SendOptionCard;
