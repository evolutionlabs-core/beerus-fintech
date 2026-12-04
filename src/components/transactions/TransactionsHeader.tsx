import { Skeleton } from "@heroui/react";

import AsyncBoundary from "#/components/AsyncBoundary";
import PageTitle from "#/components/PageTitle";

import TransactionsAccountLine from "./TransactionsAccountLine";

const TransactionsHeader = () => (
  <div className="flex flex-col gap-1">
    <PageTitle>Transactions</PageTitle>
    <AsyncBoundary
      fallback={<Skeleton className="h-5 w-56 rounded-bf-sm" />}
      errorTitle="Couldn't load account details"
      isCompactError
    >
      <TransactionsAccountLine />
    </AsyncBoundary>
  </div>
);

export default TransactionsHeader;
