import { useSuspenseQuery } from "@tanstack/react-query";

import { accountOverviewQueryOptions } from "#/lib/queries";

const TransactionsAccountLine = () => {
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);

  return (
    <p className="text-bf-body text-bf-ink-muted tabular-nums">
      {account.bank_name} · {account.account_number}
    </p>
  );
};

export default TransactionsAccountLine;
