import { ArrowUpRightIcon, BankIcon } from "@phosphor-icons/react";

import SendOptionCard from "./SendOptionCard";

const SendOptions = () => (
  <div className="grid grid-cols-2 gap-2 md:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] md:gap-3">
    <SendOptionCard
      network="beerus"
      icon={ArrowUpRightIcon}
      title="To Beerus users"
      description="Instant"
      badge="Free"
    />
    <SendOptionCard
      network="bank"
      icon={BankIcon}
      title="To other banks"
      description="Any Nigerian bank"
    />
  </div>
);

export default SendOptions;
