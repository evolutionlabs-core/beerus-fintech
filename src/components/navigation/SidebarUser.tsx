import { Avatar } from "@heroui/react";

import { getInitials } from "#/lib/user";

import LogOutButton from "./LogOutButton";

type SidebarUserProps = {
  name: string;
};

const SidebarUser = ({ name }: SidebarUserProps) => (
  <div className="mt-3 flex items-center gap-2.5 border-t border-bf-line p-3">
    <Avatar color="accent" variant="soft" className="size-9" aria-hidden>
      <Avatar.Fallback className="text-bf-meta font-semibold">{getInitials(name)}</Avatar.Fallback>
    </Avatar>
    <span className="min-w-0 flex-1 truncate text-bf-label text-bf-ink">{name}</span>
    <LogOutButton isIconOnly />
  </div>
);

export default SidebarUser;
