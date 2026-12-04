import { createFileRoute } from "@tanstack/react-router";

import CreateAccountForm from "#/components/account-created/CreateAccountForm";

export const Route = createFileRoute("/_onboarding/create-account")({
  head: () => ({ meta: [{ title: "Create account · Beerus" }] }),
  component: CreateAccountForm,
});
