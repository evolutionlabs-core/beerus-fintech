import { createFileRoute } from "@tanstack/react-router";

import CreateAccountFlow from "#/components/account-created/CreateAccountFlow";

export const Route = createFileRoute("/_onboarding/create-account")({
  head: () => ({ meta: [{ title: "Create account · Beerus" }] }),
  component: CreateAccountFlow,
});
