import { useSuspenseQuery } from "@tanstack/react-query";

import TransferRow from "#/components/transfers/TransferRow";
import { latestMoneyInQueryOptions } from "#/lib/queries";

import LatestMoneyInEmpty from "./LatestMoneyInEmpty";

const LatestMoneyInContent = () => {
  const { data: transfer } = useSuspenseQuery(latestMoneyInQueryOptions);

  if (!transfer) return <LatestMoneyInEmpty />;

  return <TransferRow transfer={transfer} />;
};

export default LatestMoneyInContent;
