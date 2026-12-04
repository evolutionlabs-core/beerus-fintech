import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const TITLE_WIDTHS = ["w-48", "w-56", "w-52"] as const;

const HowItWorksSkeleton = () => (
  <LoadingRegion label="Loading steps" className="flex flex-col gap-4">
    {TITLE_WIDTHS.map((width) => (
      <div key={width} className="flex items-start gap-4">
        <Skeleton className="size-7 shrink-0 rounded-bf-full" />
        <div className="flex flex-1 flex-col gap-2 pt-1">
          <Skeleton className={`h-3.5 max-w-full rounded-bf-sm ${width}`} />
          <Skeleton className="h-3 w-3/4 rounded-bf-sm" />
        </div>
      </div>
    ))}
  </LoadingRegion>
);

export default HowItWorksSkeleton;
