import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const DETAIL_ROWS = ["first", "second", "third", "fourth", "fifth"] as const;
const PROGRESS_STEPS = ["first", "second", "third"] as const;

const TransferDetailSkeleton = () => (
  <LoadingRegion label="Loading transaction" className="flex flex-col gap-8">
    <div className="flex items-center gap-4">
      <Skeleton className="size-14 shrink-0 rounded-bf-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3.5 w-36 rounded-bf-sm" />
        <Skeleton className="h-9 w-56 rounded-bf-md" />
        <Skeleton className="h-4 w-40 rounded-bf-sm" />
      </div>
    </div>
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-2 rounded-bf-lg bg-bf-surface-muted px-6 py-4">
        {DETAIL_ROWS.map((row) => (
          <div key={row} className="flex justify-between gap-4 py-2">
            <Skeleton className="h-3.5 w-24 rounded-bf-sm" />
            <Skeleton className="h-3.5 w-32 rounded-bf-sm" />
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5 rounded-bf-lg bg-bf-surface-muted p-6">
        {PROGRESS_STEPS.map((step) => (
          <div key={step} className="flex items-center gap-3.5">
            <Skeleton className="size-5 shrink-0 rounded-bf-full" />
            <Skeleton className="h-3.5 w-40 rounded-bf-sm" />
          </div>
        ))}
      </div>
    </div>
  </LoadingRegion>
);

export default TransferDetailSkeleton;
