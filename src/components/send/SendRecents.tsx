import { buttonVariants } from "@heroui/styles";
import { PlusIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import SectionHeader from "#/components/SectionHeader";

import SendRecentsList from "./SendRecentsList";
import SendRecentsSkeleton from "./SendRecentsSkeleton";

const SendRecents = () => (
  <section aria-labelledby="send-recents-heading" className="flex flex-col gap-3">
    <SectionHeader headingId="send-recents-heading" title="Recents" />
    <AsyncBoundary fallback={<SendRecentsSkeleton />} errorTitle="Couldn't load recent recipients">
      <SendRecentsList />
    </AsyncBoundary>
    <Link
      to="/send"
      search={{ newRecipient: "bank" }}
      className={buttonVariants({
        variant: "primary",
        size: "lg",
        fullWidth: true,
        className: "h-12",
      })}
    >
      <PlusIcon size={16} aria-hidden />
      Send to new recipient
    </Link>
  </section>
);

export default SendRecents;
