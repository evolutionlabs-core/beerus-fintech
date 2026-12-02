import AsyncBoundary from "#/components/AsyncBoundary";
import SectionHeader from "#/components/SectionHeader";

import SendAgainList from "./SendAgainList";
import SendAgainSkeleton from "./SendAgainSkeleton";

const SendAgain = () => (
  <section aria-labelledby="send-again-heading" className="flex flex-col gap-3">
    <SectionHeader
      headingId="send-again-heading"
      title="Send again"
      link={{ to: "/send", label: "New transfer" }}
    />
    <AsyncBoundary fallback={<SendAgainSkeleton />} errorTitle="Couldn't load recent recipients">
      <SendAgainList />
    </AsyncBoundary>
  </section>
);

export default SendAgain;
