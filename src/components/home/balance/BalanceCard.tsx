import { useSuspenseQuery } from "@tanstack/react-query";

import { accountOverviewQueryOptions } from "#/lib/queries";

import BalanceAmount from "./BalanceAmount";
import BalanceCardActions from "./BalanceCardActions";
import BalanceCardRings from "./BalanceCardRings";
import CopyAccountNumberButton from "./CopyAccountNumberButton";

const BalanceCard = () => {
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);

  return (
    <section
      aria-label="Balance"
      className="relative flex flex-col gap-7 overflow-hidden rounded-bf-lg bg-bf-brand p-5 text-bf-on-brand md:p-7"
    >
      <BalanceCardRings />
      <div className="relative flex flex-wrap items-center justify-between gap-3 text-bf-meta text-bf-on-brand-muted">
        <span>
          {account.name} · {account.bank_name}
        </span>
        <CopyAccountNumberButton accountNumber={account.account_number} />
      </div>
      <BalanceAmount balance={account.balance_minor} />
      <BalanceCardActions canSend={account.balance_minor > 0n} />
    </section>
  );
};

export default BalanceCard;
