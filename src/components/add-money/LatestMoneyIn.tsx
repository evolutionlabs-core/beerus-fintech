import AsyncBoundary from "#/components/AsyncBoundary";
import SectionHeader from "#/components/SectionHeader";
import TransferListSkeleton from "#/components/transfers/TransferListSkeleton";

import LatestMoneyInContent from "./LatestMoneyInContent";

const LatestMoneyIn = () => (
  <section aria-labelledby="latest-money-in-heading" className="flex flex-col gap-3">
    <SectionHeader headingId="latest-money-in-heading" title="Latest money in" />
    <AsyncBoundary
      fallback={<TransferListSkeleton label="Loading latest money in" rows={1} />}
      errorTitle="Couldn't load your latest money in"
    >
      <LatestMoneyInContent />
    </AsyncBoundary>
  </section>
);

export default LatestMoneyIn;
