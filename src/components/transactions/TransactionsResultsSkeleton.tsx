import { Skeleton } from "@heroui/react";

import LoadingRegion from "#/components/LoadingRegion";
import TransferListSkeleton from "#/components/transfers/TransferListSkeleton";

const TILES = ["money-in", "money-out", "count"] as const;

const TransactionsResultsSkeleton = () => (
  <div className="flex flex-col gap-7">
    <LoadingRegion
      label="Loading monthly totals"
      className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2"
    >
      {TILES.map((tile) => (
        <div key={tile} className="flex flex-col gap-2 rounded-bf-md bg-bf-surface-muted px-6 py-4">
          <Skeleton className="h-3 w-20 rounded-bf-sm" />
          <Skeleton className="h-6 w-32 rounded-bf-sm" />
        </div>
      ))}
    </LoadingRegion>
    <TransferListSkeleton label="Loading transactions" />
  </div>
);

export default TransactionsResultsSkeleton;
