import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";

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
      <Suspense fallback={<HomeGreetingSkeleton />}>
        <HomeGreeting />
      </Suspense>
    </div>

    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-10">
        <Suspense fallback={<BalanceCardSkeleton />}>
          <BalanceCard />
        </Suspense>
        <RecentTransfers />
      </div>

      <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
        <Suspense fallback={<MonthSummarySkeleton />}>
          <MonthSummary />
        </Suspense>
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
