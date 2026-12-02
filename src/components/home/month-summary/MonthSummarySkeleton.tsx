import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const MonthSummarySkeleton = () => (
  <LoadingRegion
    label="Loading this month's summary"
    className="flex flex-col gap-5 rounded-bf-lg bg-bf-surface-muted p-6"
  >
    <Skeleton className="h-5 w-30 rounded-bf-sm" />
    <Skeleton className="h-2 w-full rounded-bf-full" />
    <Skeleton className="h-2 w-full rounded-bf-full" />
    <Skeleton className="h-3.5 w-3/5 rounded-bf-sm" />
  </LoadingRegion>
);

export default MonthSummarySkeleton;
