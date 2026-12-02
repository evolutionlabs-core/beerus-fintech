import { useSuspenseQuery } from "@tanstack/react-query";

import RecipientRow from "#/components/recipients/RecipientRow";
import { recentRecipientsQueryOptions } from "#/lib/queries";

const SendAgainList = () => {
  const { data: recipients } = useSuspenseQuery(recentRecipientsQueryOptions);

  if (recipients.length === 0) {
    return (
      <p className="text-bf-label font-normal text-bf-ink-muted">
        People you send money to will show up here.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {recipients.map((recipient) => (
        <li key={recipient.counterparty_account_number}>
          <RecipientRow recipient={recipient} />
        </li>
      ))}
    </ul>
  );
};

export default SendAgainList;
