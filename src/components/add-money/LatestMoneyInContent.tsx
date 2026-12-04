import { useSuspenseQuery } from "@tanstack/react-query";

import TransferRow from "#/components/transfers/TransferRow";
import { latestMoneyInQueryOptions } from "#/lib/queries";

const LatestMoneyInContent = () => {
  const { data: transfer } = useSuspenseQuery(latestMoneyInQueryOptions);

  if (!transfer) {
    return (
      <p className="text-bf-label font-normal text-bf-ink-muted">
        Money you receive will show up here.
      </p>
    );
  }

  return <TransferRow transfer={transfer} />;
};

export default LatestMoneyInContent;
