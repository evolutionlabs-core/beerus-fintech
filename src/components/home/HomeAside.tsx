import { useSuspenseQuery } from "@tanstack/react-query";

import AsyncBoundary from "#/components/AsyncBoundary";
import { recentTransfersQueryOptions } from "#/lib/queries";

import GetPaidCard from "./get-paid/GetPaidCard";
import MonthSummary from "./month-summary/MonthSummary";
import MonthSummarySkeleton from "./month-summary/MonthSummarySkeleton";
import SendAgain from "./send-again/SendAgain";

const HomeAside = () => {
  const { data: transfers } = useSuspenseQuery(recentTransfersQueryOptions);

  if (transfers.length === 0) return <GetPaidCard />;

  return (
    <>
      <AsyncBoundary
        fallback={<MonthSummarySkeleton />}
        errorTitle="Couldn't load this month's summary"
      >
        <MonthSummary />
      </AsyncBoundary>
      <SendAgain />
    </>
  );
};

export default HomeAside;
