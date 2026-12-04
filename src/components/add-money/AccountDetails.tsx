import { useSuspenseQuery } from "@tanstack/react-query";

import CopyValueButton from "#/components/CopyValueButton";
import { accountOverviewQueryOptions, payerSeenNameQueryOptions } from "#/lib/queries";

import AccountDetailRow from "./AccountDetailRow";
import AddMoneyActions from "./AddMoneyActions";

const AccountDetails = () => {
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);
  const { data: accountName } = useSuspenseQuery(payerSeenNameQueryOptions);

  return (
    <>
      <section
        aria-label="Your account details"
        className="rounded-bf-lg bg-bf-surface-muted px-6 py-2"
      >
        <dl className="flex flex-col">
          <AccountDetailRow label="Account name">{accountName}</AccountDetailRow>
          <AccountDetailRow
            label="Account number"
            valueClassName="text-bf-drawer-title tracking-[0.04em] tabular-nums"
            action={<CopyValueButton value={account.account_number} valueName="account number" />}
          >
            {account.account_number}
          </AccountDetailRow>
          <AccountDetailRow label="Bank">{account.bank_name}</AccountDetailRow>
        </dl>
      </section>
      <AddMoneyActions account={account} accountName={accountName} />
    </>
  );
};

export default AccountDetails;
