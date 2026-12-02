import { Skeleton } from "@heroui/react";
import { Suspense } from "react";

import PageTitle from "#/components/PageTitle";

import TransactionsAccountLine from "./TransactionsAccountLine";

const TransactionsHeader = () => (
  <div className="flex flex-col gap-1">
    <PageTitle>Transactions</PageTitle>
    <Suspense fallback={<Skeleton className="h-5 w-56 rounded-bf-sm" />}>
      <TransactionsAccountLine />
    </Suspense>
  </div>
);

export default TransactionsHeader;
