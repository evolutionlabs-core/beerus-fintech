import { Button } from "@heroui/react";
import { SignOutIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { logOut } from "#/lib/session.functions";

const LogOutButton = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const logout = useMutation({
    mutationFn: () => logOut(),
    onSuccess: () => {
      queryClient.clear();
      void navigate({ to: "/log-in", replace: true });
    },
  });

  return (
    <Button
      isIconOnly
      variant="ghost"
      size="sm"
      aria-label="Log out"
      isPending={logout.isPending}
      onPress={() => logout.mutate()}
      className="text-bf-ink-muted"
    >
      <SignOutIcon size={18} aria-hidden />
    </Button>
  );
};

export default LogOutButton;
