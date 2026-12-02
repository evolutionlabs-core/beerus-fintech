import { queryOptions } from "@tanstack/react-query";

import {
  fetchAccountOverview,
  fetchBanks,
  lookupAccount,
  fetchLatestMoneyIn,
  fetchMonthSummary,
  fetchRecentRecipients,
  fetchRecentTransfers,
  fetchTransfer,
  fetchTransfersByMonth,
} from "./api";

const RECENT_TRANSFERS_LIMIT = 6;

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

const recentRecipientsQueryOptions = (limit: number) =>
  queryOptions({
    queryKey: ["recipients", "recent", limit],
    queryFn: () => fetchRecentRecipients(limit),
  });

const sendAgainRecipientsQueryOptions = recentRecipientsQueryOptions(3);

const sendRecentRecipientsQueryOptions = recentRecipientsQueryOptions(5);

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

const banksQueryOptions = queryOptions({
  queryKey: ["banks"],
  queryFn: fetchBanks,
  staleTime: Number.POSITIVE_INFINITY,
});

const accountLookupQueryOptions = (bankName: string, accountNumber: string) =>
  queryOptions({
    queryKey: ["account-lookup", bankName, accountNumber],
    queryFn: () => lookupAccount(bankName, accountNumber),
    staleTime: 5 * 60 * 1000,
  });

export {
  accountLookupQueryOptions,
  accountOverviewQueryOptions,
  banksQueryOptions,
  latestMoneyInQueryOptions,
  transferQueryOptions,
  transfersByMonthQueryOptions,
  monthSummaryQueryOptions,
  sendAgainRecipientsQueryOptions,
  sendRecentRecipientsQueryOptions,
  recentTransfersQueryOptions,
};
