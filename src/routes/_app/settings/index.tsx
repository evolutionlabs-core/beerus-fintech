import { createFileRoute } from "@tanstack/react-router";

import PageTitle from "#/components/PageTitle";
import LogOutButton from "#/components/navigation/LogOutButton";

const SettingsPage = () => (
  <div className="flex flex-col items-start gap-6">
    <PageTitle>Settings</PageTitle>
    <LogOutButton />
  </div>
);

export const Route = createFileRoute("/_app/settings/")({
  head: () => ({ meta: [{ title: "Settings · Beerus" }] }),
  component: SettingsPage,
});
