import { queryOptions } from "@tanstack/react-query";

import {
  fetchAccountOverview,
  fetchLatestMoneyIn,
  fetchMonthSummary,
  fetchRecentRecipients,
  fetchRecentTransfers,
} from "./api";

const RECENT_TRANSFERS_LIMIT = 6;
const RECENT_RECIPIENTS_LIMIT = 3;

const accountOverviewQueryOptions = queryOptions({
  queryKey: ["account", "overview"],
  queryFn: fetchAccountOverview,
});

const recentTransfersQueryOptions = queryOptions({
  queryKey: ["transfers", "recent", RECENT_TRANSFERS_LIMIT],
  queryFn: () => fetchRecentTransfers(RECENT_TRANSFERS_LIMIT),
});

const monthSummaryQueryOptions = queryOptions({
  queryKey: ["transfers", "month-summary"],
  queryFn: fetchMonthSummary,
});

const recentRecipientsQueryOptions = queryOptions({
  queryKey: ["recipients", "recent", RECENT_RECIPIENTS_LIMIT],
  queryFn: () => fetchRecentRecipients(RECENT_RECIPIENTS_LIMIT),
});

const latestMoneyInQueryOptions = queryOptions({
  queryKey: ["transfers", "latest-money-in"],
  queryFn: fetchLatestMoneyIn,
});

export {
  accountOverviewQueryOptions,
  latestMoneyInQueryOptions,
  monthSummaryQueryOptions,
  recentRecipientsQueryOptions,
  recentTransfersQueryOptions,
};
