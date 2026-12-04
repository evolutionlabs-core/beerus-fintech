import { noop } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import AccountDetails from "#/components/add-money/AccountDetails";
import AccountDetailsSkeleton from "#/components/add-money/AccountDetailsSkeleton";
import HowItWorks from "#/components/add-money/HowItWorks";
import LatestMoneyIn from "#/components/add-money/LatestMoneyIn";
import BackLink from "#/components/BackLink";
import PageTitle from "#/components/PageTitle";
import {
  accountOverviewQueryOptions,
  latestMoneyInQueryOptions,
  payerSeenNameQueryOptions,
} from "#/lib/queries";

const AddMoneyPage = () => (
  <div className="mx-auto flex w-full max-w-140 flex-col gap-8">
    <div className="flex flex-col gap-4">
      <BackLink to="/home" label="Home" />
      <div className="flex flex-col gap-1">
        <PageTitle>Add money</PageTitle>
        <p className="text-bf-body text-bf-ink-muted">
          Send a transfer from any bank app to the account below. It usually arrives in seconds.
        </p>
      </div>
    </div>

    <AsyncBoundary
      fallback={<AccountDetailsSkeleton />}
      errorTitle="Couldn't load your account details"
    >
      <AccountDetails />
    </AsyncBoundary>
    <HowItWorks />
    <LatestMoneyIn />
  </div>
);

export const Route = createFileRoute("/_app/home/add-money/")({
  head: () => ({ meta: [{ title: "Add money · Beerus" }] }),
  loader: ({ context: { queryClient } }): void => {
    queryClient.query(accountOverviewQueryOptions).catch(noop);
    queryClient.query(latestMoneyInQueryOptions).catch(noop);
    queryClient.query(payerSeenNameQueryOptions).catch(noop);
  },
  component: AddMoneyPage,
});
