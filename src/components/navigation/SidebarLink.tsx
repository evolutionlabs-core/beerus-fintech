import { Link } from "@tanstack/react-router";

import type { NavItem } from "./navItems";

type SidebarLinkProps = {
  item: NavItem;
};

const SidebarLink = ({ item }: SidebarLinkProps) => {
  const { to, label, icon: Icon, exact } = item;

  return (
    <Link
      to={to}
      activeOptions={{ exact }}
      className="flex h-11 items-center gap-3 rounded-bf-md px-3 text-bf-button transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bf-brand-text"
      activeProps={{ className: "bg-bf-surface text-bf-ink shadow-bf-pill" }}
      inactiveProps={{
        className: "text-bf-ink-muted hover:bg-bf-surface-hover hover:text-bf-ink",
      }}
    >
      <Icon size={20} aria-hidden />
      {label}
    </Link>
  );
};

export default SidebarLink;
