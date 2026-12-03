import { noop } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import NewRecipientModal from "#/components/send/new-recipient/NewRecipientModal";
import SendHeader from "#/components/send/SendHeader";
import SendOptions from "#/components/send/SendOptions";
import SendRecents from "#/components/send/SendRecents";
import {
  accountOverviewQueryOptions,
  banksQueryOptions,
  sendRecentRecipientsQueryOptions,
} from "#/lib/queries";
import { isSendNetwork } from "#/lib/send";
import type { SendNetwork } from "#/lib/send";

type SendSearch = {
  newRecipient?: SendNetwork;
};

const SendPage = () => {
  const { newRecipient } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <div className="mx-auto flex w-full max-w-220 flex-col gap-5 md:gap-7">
      <SendHeader />
      <SendOptions />
      <SendRecents />
      {newRecipient && (
        <NewRecipientModal
          key={newRecipient}
          network={newRecipient}
          onClose={() => navigate({ search: {}, replace: true })}
        />
      )}
    </div>
  );
};

export const Route = createFileRoute("/_app/send/")({
  validateSearch: (search: Record<string, unknown>): SendSearch => ({
    newRecipient: isSendNetwork(search.newRecipient) ? search.newRecipient : undefined,
  }),
  loader: ({ context: { queryClient } }): void => {
    queryClient.query(accountOverviewQueryOptions).catch(noop);
    queryClient.query(sendRecentRecipientsQueryOptions).catch(noop);
    queryClient.query(banksQueryOptions).catch(noop);
  },
  head: () => ({ meta: [{ title: "Send money · Beerus" }] }),
  component: SendPage,
});
