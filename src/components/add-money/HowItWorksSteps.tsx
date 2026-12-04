import { useSuspenseQuery } from "@tanstack/react-query";

import { accountOverviewQueryOptions, payerSeenNameQueryOptions } from "#/lib/queries";
import type { AccountOverview } from "#/lib/types";

type Step = {
  title: string;
  description: string;
};

const getSteps = (account: AccountOverview, accountName: string): Step[] => [
  {
    title: "Open your other bank app",
    description: "Any Nigerian bank or wallet that can send a transfer.",
  },
  {
    title: `Send to ${account.account_number}, ${account.bank_name}`,
    description: `Check that the name shows as ${accountName} before you confirm.`,
  },
  {
    title: "We'll notify you when it lands",
    description: "Money from any bank arrives in full, with no charges.",
  },
];

const HowItWorksSteps = () => {
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);
  const { data: accountName } = useSuspenseQuery(payerSeenNameQueryOptions);

  return (
    <ol className="flex flex-col gap-4">
      {getSteps(account, accountName).map((step, index) => (
        <li key={step.title} className="flex items-start gap-4">
          <span
            aria-hidden
            className="flex size-7 shrink-0 items-center justify-center rounded-bf-full bg-bf-brand-soft text-bf-meta font-semibold text-bf-brand-text"
          >
            {index + 1}
          </span>
          <span className="flex flex-col">
            <span className="text-bf-button text-bf-ink">{step.title}</span>
            <span className="text-bf-label font-normal text-bf-ink-muted">{step.description}</span>
          </span>
        </li>
      ))}
    </ol>
  );
};

export default HowItWorksSteps;
