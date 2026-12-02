import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const ROWS = ["first", "second", "third"] as const;

const SendAgainSkeleton = () => (
  <LoadingRegion label="Loading recent recipients" className="flex flex-col gap-2">
    {ROWS.map((row) => (
      <div
        key={row}
        className="flex items-center gap-3 rounded-bf-md bg-bf-surface-muted px-5 py-3.5"
      >
        <Skeleton className="size-10 shrink-0 rounded-bf-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3.5 w-1/2 rounded-bf-sm" />
          <Skeleton className="h-3 w-3/4 rounded-bf-sm" />
        </div>
      </div>
    ))}
  </LoadingRegion>
);

export default SendAgainSkeleton;
