import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const ON_BRAND = "bg-bf-on-brand/15";

const BalanceCardSkeleton = () => (
  <LoadingRegion
    label="Loading balance"
    className="flex flex-col gap-7 rounded-bf-lg bg-bf-brand p-5 md:p-7"
  >
    <div className="flex justify-between gap-3">
      <Skeleton animationType="pulse" className={`h-3.5 w-44 rounded-bf-sm ${ON_BRAND}`} />
      <Skeleton animationType="pulse" className={`h-3.5 w-28 rounded-bf-sm ${ON_BRAND}`} />
    </div>
    <div className="flex flex-col gap-2.5">
      <Skeleton animationType="pulse" className={`h-3 w-30 rounded-bf-sm ${ON_BRAND}`} />
      <Skeleton
        animationType="pulse"
        className={`h-10 w-64 max-w-full rounded-bf-md ${ON_BRAND}`}
      />
    </div>
    <div className="flex gap-2">
      <Skeleton animationType="pulse" className={`h-10 w-26 rounded-bf-md ${ON_BRAND}`} />
      <Skeleton animationType="pulse" className={`h-10 w-35 rounded-bf-md ${ON_BRAND}`} />
    </div>
  </LoadingRegion>
);

export default BalanceCardSkeleton;
