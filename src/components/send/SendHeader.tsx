import { Skeleton } from "@heroui/react";
import { Suspense } from "react";

import PageTitle from "#/components/PageTitle";

import AvailableBalance from "./AvailableBalance";

const SendHeader = () => (
  <div className="flex flex-col gap-1">
    <PageTitle>Send money</PageTitle>
    <Suspense fallback={<Skeleton className="h-5 w-40 rounded-bf-sm" />}>
      <AvailableBalance />
    </Suspense>
  </div>
);

export default SendHeader;
