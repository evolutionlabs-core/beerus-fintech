import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const VALUE_WIDTHS = ["w-28", "w-44", "w-20"] as const;

const AccountDetailsSkeleton = () => (
  <LoadingRegion label="Loading your account details" className="flex flex-col gap-8">
    <div className="rounded-bf-lg bg-bf-surface-muted px-6 py-2">
      {VALUE_WIDTHS.map((width) => (
        <div
          key={width}
          className="flex flex-col gap-2 border-b border-bf-line py-4 last:border-b-0"
        >
          <Skeleton className="h-3 w-24 rounded-bf-sm" />
          <Skeleton className={`h-5 rounded-bf-sm ${width}`} />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-2 gap-2">
      <Skeleton className="h-11 rounded-bf-md" />
      <Skeleton className="h-11 rounded-bf-md" />
    </div>
  </LoadingRegion>
);

export default AccountDetailsSkeleton;
