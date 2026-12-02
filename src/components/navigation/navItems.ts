import { ArrowUpRightIcon, ArrowsDownUpIcon, GearSixIcon, HouseIcon } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import type { LinkProps } from "@tanstack/react-router";

type NavItem = {
  to: NonNullable<LinkProps["to"]>;
  label: string;
  icon: Icon;
  exact?: boolean;
};

const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { to: "/", label: "Home", icon: HouseIcon, exact: true },
  { to: "/send", label: "Send", icon: ArrowUpRightIcon },
  { to: "/transactions", label: "Transactions", icon: ArrowsDownUpIcon },
];

const SETTINGS_NAV_ITEM: NavItem = { to: "/settings", label: "Settings", icon: GearSixIcon };

export { PRIMARY_NAV_ITEMS, SETTINGS_NAV_ITEM };
export type { NavItem };
