import { Avatar, Button } from "@heroui/react";
import { SignOutIcon } from "@phosphor-icons/react";

import { getInitials } from "#/lib/user";

type SidebarUserProps = {
  name: string;
};

const SidebarUser = ({ name }: SidebarUserProps) => (
  <div className="mt-3 flex items-center gap-2.5 border-t border-bf-line p-3">
    <Avatar color="accent" variant="soft" className="size-9" aria-hidden>
      <Avatar.Fallback className="text-bf-meta font-semibold">{getInitials(name)}</Avatar.Fallback>
    </Avatar>
    <span className="min-w-0 flex-1 truncate text-bf-label text-bf-ink">{name}</span>
    <Button isIconOnly variant="ghost" size="sm" aria-label="Log out" className="text-bf-ink-muted">
      <SignOutIcon size={18} aria-hidden />
    </Button>
  </div>
);

export default SidebarUser;
