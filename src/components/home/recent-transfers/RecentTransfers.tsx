import AsyncBoundary from "#/components/AsyncBoundary";
import SectionHeader from "#/components/SectionHeader";
import TransferListSkeleton from "#/components/transfers/TransferListSkeleton";

import RecentTransfersList from "./RecentTransfersList";

const RecentTransfers = () => (
  <section aria-labelledby="recent-transfers-heading" className="flex flex-col gap-4">
    <SectionHeader
      headingId="recent-transfers-heading"
      title="Recent transactions"
      link={{ to: "/transactions", label: "View all" }}
    />
    <AsyncBoundary
      fallback={<TransferListSkeleton label="Loading recent transactions" />}
      errorTitle="Couldn't load recent transactions"
    >
      <RecentTransfersList />
    </AsyncBoundary>
  </section>
);

export default RecentTransfers;
