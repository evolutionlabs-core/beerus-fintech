import { createFileRoute } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import BalanceCard from "#/components/home/balance/BalanceCard";
import BalanceCardSkeleton from "#/components/home/balance/BalanceCardSkeleton";
import HomeGreeting from "#/components/home/HomeGreeting";
import HomeGreetingSkeleton from "#/components/home/HomeGreetingSkeleton";
import MonthSummary from "#/components/home/month-summary/MonthSummary";
import MonthSummarySkeleton from "#/components/home/month-summary/MonthSummarySkeleton";
import RecentTransfers from "#/components/home/recent-transfers/RecentTransfers";
import SendAgain from "#/components/home/send-again/SendAgain";
import MobileHeader from "#/components/navigation/MobileHeader";
import {
  accountOverviewQueryOptions,
  monthSummaryQueryOptions,
  sendAgainRecipientsQueryOptions,
  recentTransfersQueryOptions,
} from "#/lib/queries";

const HomePage = () => (
  <div className="flex flex-col gap-8">
    <div className="flex flex-col gap-5">
      <MobileHeader />
      <AsyncBoundary
        fallback={<HomeGreetingSkeleton />}
        errorTitle="Couldn't load your account"
        isCompactError
      >
        <HomeGreeting />
      </AsyncBoundary>
    </div>

    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-10">
        <AsyncBoundary
          fallback={<BalanceCardSkeleton />}
          errorTitle="Couldn't load your balance"
        >
          <BalanceCard />
        </AsyncBoundary>
        <RecentTransfers />
      </div>

      <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
        <AsyncBoundary
          fallback={<MonthSummarySkeleton />}
          errorTitle="Couldn't load this month's summary"
        >
          <MonthSummary />
        </AsyncBoundary>
        <SendAgain />
      </aside>
    </div>
  </div>
);

export const Route = createFileRoute("/_app/home/")({
  head: () => ({ meta: [{ title: "Home · Beerus" }] }),
  loader: ({ context: { queryClient } }): void => {
    queryClient.prefetchQuery(accountOverviewQueryOptions);
    queryClient.prefetchQuery(recentTransfersQueryOptions);
    queryClient.prefetchQuery(monthSummaryQueryOptions);
    queryClient.prefetchQuery(sendAgainRecipientsQueryOptions);
  },
  component: HomePage,
});
