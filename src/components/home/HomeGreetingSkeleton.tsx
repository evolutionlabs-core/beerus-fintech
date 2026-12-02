import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";

const HomeGreetingSkeleton = () => (
  <LoadingRegion label="Loading your account" className="flex flex-col gap-2.5">
    <Skeleton className="h-9 w-80 max-w-full rounded-bf-md" />
    <Skeleton className="h-4 w-40 rounded-bf-sm" />
  </LoadingRegion>
);

export default HomeGreetingSkeleton;
