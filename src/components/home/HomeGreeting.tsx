import { useSuspenseQuery } from "@tanstack/react-query";

import PageTitle from "#/components/PageTitle";
import { formatLongDate, getGreeting } from "#/lib/format";
import { accountOverviewQueryOptions } from "#/lib/queries";

const HomeGreeting = () => {
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);
  const now = new Date();
  const [firstName] = account.name.split(" ");

  return (
    <div className="flex flex-col gap-1">
      <PageTitle>
        {getGreeting(now)}, {firstName}
      </PageTitle>
      <p className="text-bf-body text-bf-ink-muted">{formatLongDate(now)}</p>
    </div>
  );
};

export default HomeGreeting;
