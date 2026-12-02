import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/")({
  beforeLoad: (): never => {
    throw redirect({ to: "/home", replace: true });
  },
});
