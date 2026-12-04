import { Avatar } from "@heroui/react";

import BeerusBrand from "#/components/brand/BeerusBrand";
import { CUSTOMER } from "#/lib/data";
import { getInitials } from "#/lib/user";

import DarkModeToggleButton from "./DarkModeToggleButton";

const MobileHeader = () => (
  <header className="flex items-center gap-3 md:hidden">
    <div className="flex-1">
      <BeerusBrand />
    </div>
    <DarkModeToggleButton />
    <Avatar color="accent" variant="soft" role="img" aria-label={CUSTOMER.name}>
      <Avatar.Fallback className="text-bf-meta font-semibold">
        {getInitials(CUSTOMER.name)}
      </Avatar.Fallback>
    </Avatar>
  </header>
);

export default MobileHeader;
