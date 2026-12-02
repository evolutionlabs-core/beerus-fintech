import { queryOptions } from "@tanstack/react-query";

import {
  fetchAccountOverview,
  fetchLatestMoneyIn,
  fetchMonthSummary,
  fetchRecentRecipients,
  fetchRecentTransfers,
  fetchTransfer,
  fetchTransfersByMonth,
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

const transfersByMonthQueryOptions = (month: string) =>
  queryOptions({
    queryKey: ["transfers", "month", month],
    queryFn: () => fetchTransfersByMonth(month),
  });

const transferQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["transfers", "detail", id],
    queryFn: () => fetchTransfer(id),
  });

export {
  accountOverviewQueryOptions,
  latestMoneyInQueryOptions,
  transferQueryOptions,
  transfersByMonthQueryOptions,
  monthSummaryQueryOptions,
  recentRecipientsQueryOptions,
  recentTransfersQueryOptions,
};
