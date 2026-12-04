import { createFileRoute } from "@tanstack/react-router";

import LogInForm from "#/components/log-in/LogInForm";

export const Route = createFileRoute("/_onboarding/log-in")({
  head: () => ({ meta: [{ title: "Log in · Beerus" }] }),
  component: LogInForm,
});
