import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const ROWS = ["first", "second", "third", "fourth"] as const;

const SendRecentsSkeleton = () => (
  <LoadingRegion
    label="Loading recent recipients"
    className="divide-y divide-bf-line overflow-hidden rounded-bf-lg bg-bf-surface-muted"
  >
    {ROWS.map((row) => (
      <div key={row} className="flex items-center gap-3 px-4 py-3 md:px-6 md:py-4">
        <Skeleton className="size-10 shrink-0 rounded-bf-full md:size-11" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3.5 w-1/3 rounded-bf-sm" />
          <Skeleton className="h-3 w-1/2 rounded-bf-sm" />
        </div>
      </div>
    ))}
  </LoadingRegion>
);

export default SendRecentsSkeleton;
