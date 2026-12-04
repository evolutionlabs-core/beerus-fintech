import { noop } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import StatementView from "#/components/statement/StatementView";
import { isMonthKey } from "#/lib/format";
import { accountOverviewQueryOptions, statementQueryOptions } from "#/lib/queries";

const StatementPage = () => {
  const { month } = Route.useParams();

  return (
    <AsyncBoundary
      fallback={<p className="text-bf-body text-bf-ink-muted">Preparing your statement…</p>}
      errorTitle="Couldn't load this statement"
      resetKeys={[month]}
    >
      <StatementView month={month} />
    </AsyncBoundary>
  );
};

export const Route = createFileRoute("/_print/statement/$month")({
  beforeLoad: ({ params }): void => {
    if (!isMonthKey(params.month)) throw redirect({ to: "/transactions", replace: true });
  },
  loader: ({ context: { queryClient }, params }): void => {
    queryClient.query(statementQueryOptions(params.month)).catch(noop);
    queryClient.query(accountOverviewQueryOptions).catch(noop);
  },
  head: () => ({ meta: [{ title: "Statement · Beerus" }] }),
  component: StatementPage,
});
