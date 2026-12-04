import { Link } from "@tanstack/react-router";

import { PRIMARY_NAV_ITEMS } from "./navItems";

const MobileNav = () => (
  <nav
    aria-label="Main"
    className="sticky bottom-0 grid auto-cols-fr grid-flow-col border-t border-bf-line bg-bf-surface px-4 pt-2 pb-[max(20px,env(safe-area-inset-bottom))] md:hidden"
  >
    {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => (
      <Link
        key={to}
        to={to}
        activeOptions={{ exact }}
        className="group flex flex-col items-center gap-1 py-1 text-xs focus-visible:outline-2 focus-visible:outline-bf-brand-text"
        activeProps={{ className: "font-semibold text-bf-ink" }}
        inactiveProps={{ className: "font-medium text-bf-ink-muted" }}
      >
        <span className="flex h-8 w-16 items-center justify-center rounded-bf-full transition-colors group-aria-[current=page]:bg-bf-surface-hover">
          <Icon size={22} aria-hidden />
        </span>
        {label}
      </Link>
    ))}
  </nav>
);

export default MobileNav;
