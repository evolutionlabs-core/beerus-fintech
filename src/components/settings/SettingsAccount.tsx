import { useSuspenseQuery } from "@tanstack/react-query";

import AccountDetailsCard from "#/components/account-created/AccountDetailsCard";
import { accountOverviewQueryOptions } from "#/lib/queries";

const SettingsAccount = () => {
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);
  return <AccountDetailsCard account={account} />;
};

export default SettingsAccount;
