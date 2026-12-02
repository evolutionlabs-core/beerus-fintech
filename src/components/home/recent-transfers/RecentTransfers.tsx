import { Suspense } from "react";

import SectionHeader from "#/components/SectionHeader";

import RecentTransfersList from "./RecentTransfersList";
import RecentTransfersSkeleton from "./RecentTransfersSkeleton";

const RecentTransfers = () => (
  <section aria-labelledby="recent-transfers-heading" className="flex flex-col gap-4">
    <SectionHeader
      headingId="recent-transfers-heading"
      title="Recent transactions"
      link={{ to: "/transactions", label: "View all" }}
    />
    <Suspense fallback={<RecentTransfersSkeleton />}>
      <RecentTransfersList />
    </Suspense>
  </section>
);

export default RecentTransfers;
