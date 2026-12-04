import { noop } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import AccountDetailsSkeleton from "#/components/add-money/AccountDetailsSkeleton";
import DarkModeSwitch from "#/components/navigation/DarkModeSwitch";
import LogOutButton from "#/components/navigation/LogOutButton";
import PageTitle from "#/components/PageTitle";
import ChangePinForm from "#/components/settings/ChangePinForm";
import SettingsAccount from "#/components/settings/SettingsAccount";
import SettingsSection from "#/components/settings/SettingsSection";
import { accountOverviewQueryOptions } from "#/lib/queries";

const SettingsPage = () => (
  <div className="mx-auto flex w-full max-w-140 flex-col gap-10">
    <PageTitle>Settings</PageTitle>
    <SettingsSection id="settings-account" title="Account">
      <AsyncBoundary
        fallback={<AccountDetailsSkeleton />}
        errorTitle="Couldn't load your account details"
      >
        <SettingsAccount />
      </AsyncBoundary>
    </SettingsSection>
    <SettingsSection id="settings-security" title="Security">
      <ChangePinForm />
    </SettingsSection>
    <SettingsSection id="settings-appearance" title="Appearance">
      <DarkModeSwitch />
    </SettingsSection>
    <SettingsSection id="settings-session" title="Session">
      <LogOutButton withLabel />
    </SettingsSection>
  </div>
);

export const Route = createFileRoute("/_app/settings/")({
  head: () => ({ meta: [{ title: "Settings · Beerus" }] }),
  loader: ({ context: { queryClient } }): void => {
    queryClient.query(accountOverviewQueryOptions).catch(noop);
  },
  component: SettingsPage,
});
