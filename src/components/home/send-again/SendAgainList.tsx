import { useSuspenseQuery } from "@tanstack/react-query";

import RecipientRow from "#/components/recipients/RecipientRow";
import { sendAgainRecipientsQueryOptions } from "#/lib/queries";

const SendAgainList = () => {
  const { data: recipients } = useSuspenseQuery(sendAgainRecipientsQueryOptions);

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
