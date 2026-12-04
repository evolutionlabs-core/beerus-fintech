import { Avatar } from "@heroui/react";
import { useRouteContext } from "@tanstack/react-router";

import BeerusBrand from "#/components/brand/BeerusBrand";
import { getInitials } from "#/lib/user";

import DarkModeToggleButton from "./DarkModeToggleButton";
import LogOutButton from "./LogOutButton";

const MobileHeader = () => {
  const { customer } = useRouteContext({ from: "/_app" });

  return (
    <header className="flex items-center gap-3 md:hidden">
      <div className="flex-1">
        <BeerusBrand />
      </div>
      <DarkModeToggleButton />
      <Avatar color="accent" variant="soft" role="img" aria-label={customer.name}>
        <Avatar.Fallback className="text-bf-meta font-semibold">
          {getInitials(customer.name)}
        </Avatar.Fallback>
      </Avatar>
      <LogOutButton />
    </header>
  );
};

export default MobileHeader;
