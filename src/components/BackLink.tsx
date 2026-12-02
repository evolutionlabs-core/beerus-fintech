import { CaretLeftIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";

type BackLinkProps = {
  to: NonNullable<LinkProps["to"]>;
  label: string;
};

const BackLink = ({ to, label }: BackLinkProps) => (
  <Link
    to={to}
    className="inline-flex items-center gap-1.5 self-start rounded-bf-sm text-bf-label font-normal text-bf-ink-muted transition-colors hover:text-bf-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-brand-text"
  >
    <CaretLeftIcon size={16} aria-hidden />
    {label}
  </Link>
);

export default BackLink;
