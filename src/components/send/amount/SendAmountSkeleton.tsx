import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const SendAmountSkeleton = () => (
  <LoadingRegion label="Loading recipient" className="flex flex-col gap-6">
    <Skeleton className="h-4 w-28 rounded-bf-sm" />
    <div className="flex items-center gap-3.5 rounded-bf-lg bg-bf-surface-muted px-5 py-4">
      <Skeleton className="size-11 shrink-0 rounded-bf-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-32 rounded-bf-sm" />
        <Skeleton className="h-3 w-44 rounded-bf-sm" />
      </div>
    </div>
    <div className="flex flex-col gap-2">
      <Skeleton className="h-3.5 w-16 rounded-bf-sm" />
      <Skeleton className="h-16 w-full rounded-bf-md" />
    </div>
    <div className="flex flex-col gap-2">
      <Skeleton className="h-3.5 w-24 rounded-bf-sm" />
      <Skeleton className="h-12 w-full rounded-bf-md" />
    </div>
    <Skeleton className="h-12 w-full rounded-bf-md" />
  </LoadingRegion>
);

export default SendAmountSkeleton;
