import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const TITLE_WIDTHS = ["w-[46%]", "w-[58%]", "w-[38%]", "w-[52%]", "w-[44%]"] as const;

type TransferListSkeletonProps = {
  label: string;
  rows?: number;
};

const TransferListSkeleton = ({ label, rows = TITLE_WIDTHS.length }: TransferListSkeletonProps) => (
  <LoadingRegion label={label} className="flex flex-col gap-2">
    {TITLE_WIDTHS.slice(0, rows).map((width) => (
      <div
        key={width}
        className="flex items-center gap-3 rounded-bf-md bg-bf-surface-muted p-4 md:px-6"
      >
        <Skeleton className="size-10 shrink-0 rounded-bf-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className={`h-3.5 rounded-bf-sm ${width}`} />
          <Skeleton className="h-3 w-2/5 rounded-bf-sm" />
        </div>
        <Skeleton className="h-4 w-24 rounded-bf-sm" />
      </div>
    ))}
  </LoadingRegion>
);

export default TransferListSkeleton;
