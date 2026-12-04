import { Skeleton } from "@heroui/react";

import AsyncBoundary from "#/components/AsyncBoundary";
import PageTitle from "#/components/PageTitle";

import AvailableBalance from "./AvailableBalance";

const SendHeader = () => (
  <div className="flex flex-col gap-1">
    <PageTitle>Send money</PageTitle>
    <AsyncBoundary
      fallback={<Skeleton className="h-5 w-40 rounded-bf-sm" />}
      errorTitle="Couldn't load your balance"
      isCompactError
    >
      <AvailableBalance />
    </AsyncBoundary>
  </div>
);

export default SendHeader;
