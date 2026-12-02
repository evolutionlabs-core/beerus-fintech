import { useSuspenseQuery } from "@tanstack/react-query";

import { formatNaira } from "#/lib/format";
import { accountOverviewQueryOptions } from "#/lib/queries";

const AvailableBalance = () => {
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);

  return (
    <p className="text-bf-body text-bf-ink-muted tabular-nums">
      {formatNaira(account.balance_minor)} available
    </p>
  );
};

export default AvailableBalance;
