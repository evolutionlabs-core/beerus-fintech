import { Link, useRouteContext } from "@tanstack/react-router";

import BeerusBrand from "#/components/brand/BeerusBrand";

import DarkModeSwitch from "./DarkModeSwitch";
import { PRIMARY_NAV_ITEMS, SETTINGS_NAV_ITEM } from "./navItems";
import SidebarLink from "./SidebarLink";
import SidebarUser from "./SidebarUser";

const Sidebar = () => {
  const { customer } = useRouteContext({ from: "/_app" });

  return (
    <aside
      aria-label="Main"
      className="sticky top-0 hidden h-dvh w-62 shrink-0 flex-col gap-8 overflow-y-auto border-r border-bf-line bg-bf-surface-muted px-4 py-6 md:flex"
    >
      <Link to="/home" className="self-start px-3">
        <BeerusBrand />
      </Link>

      <nav aria-label="Pages">
        <ul className="flex flex-col gap-2">
          {PRIMARY_NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} />
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-1">
        <DarkModeSwitch />
        <SidebarLink item={SETTINGS_NAV_ITEM} />
        <SidebarUser name={customer.name} />
      </div>
    </aside>
  );
};

export default Sidebar;
