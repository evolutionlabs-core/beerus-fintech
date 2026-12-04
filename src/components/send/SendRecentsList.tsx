import { useSuspenseQuery } from "@tanstack/react-query";

import RecipientRow from "#/components/recipients/RecipientRow";
import { sendRecentRecipientsQueryOptions } from "#/lib/queries";

const SendRecentsList = () => {
  const { data: recipients } = useSuspenseQuery(sendRecentRecipientsQueryOptions);

  if (recipients.length === 0) {
    return (
      <p className="rounded-bf-lg bg-bf-surface-muted px-6 py-8 text-center text-bf-label font-normal text-bf-ink-muted">
        People you send money to will show up here.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-bf-line overflow-hidden rounded-bf-lg bg-bf-surface-muted">
      {recipients.map((recipient) => (
        <li key={recipient.counterparty_account_number}>
          <RecipientRow recipient={recipient} className="px-4 py-3 md:px-6 md:py-4" />
        </li>
      ))}
    </ul>
  );
};

export default SendRecentsList;
