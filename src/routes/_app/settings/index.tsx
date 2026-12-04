import { createFileRoute } from "@tanstack/react-router";

import PageTitle from "#/components/PageTitle";

const SettingsPage = () => <PageTitle>Settings</PageTitle>;

export const Route = createFileRoute("/_app/settings/")({
  head: () => ({ meta: [{ title: "Settings · Beerus" }] }),
  component: SettingsPage,
});
