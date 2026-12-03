import { queryOptions } from "@tanstack/react-query";

import { fetchTransfer, fetchTransfersByMonth } from "./api";
import {
  getAccountOverview,
  getLatestMoneyIn,
  getMonthSummary,
  getRecentRecipients,
  getRecentTransfers,
} from "./home.functions";
import { getBanks, getCharges, lookupRecipient } from "./send.functions";
import type { ChargesInput } from "./types";

const RECENT_TRANSFERS_LIMIT = 6;

const accountOverviewQueryOptions = queryOptions({
  queryKey: ["account", "overview"],
  queryFn: () => getAccountOverview(),
});

const recentTransfersQueryOptions = queryOptions({
  queryKey: ["transfers", "recent", RECENT_TRANSFERS_LIMIT],
  queryFn: () => getRecentTransfers({ data: RECENT_TRANSFERS_LIMIT }),
});

const monthSummaryQueryOptions = queryOptions({
  queryKey: ["transfers", "month-summary"],
  queryFn: () => getMonthSummary(),
});

const recentRecipientsQueryOptions = (limit: number) =>
  queryOptions({
    queryKey: ["recipients", "recent", limit],
    queryFn: () => getRecentRecipients({ data: limit }),
  });

const sendAgainRecipientsQueryOptions = recentRecipientsQueryOptions(3);

const sendRecentRecipientsQueryOptions = recentRecipientsQueryOptions(5);

const latestMoneyInQueryOptions = queryOptions({
  queryKey: ["transfers", "latest-money-in"],
  queryFn: () => getLatestMoneyIn(),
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
  queryFn: () => getBanks(),
  staleTime: Number.POSITIVE_INFINITY,
});

const accountLookupQueryOptions = (bankCode: string, accountNumber: string) =>
  queryOptions({
    queryKey: ["account-lookup", bankCode, accountNumber],
    queryFn: () => lookupRecipient({ data: { bankCode, accountNumber } }),
    staleTime: 5 * 60 * 1000,
  });

const chargesQueryOptions = (input: ChargesInput) =>
  queryOptions({
    queryKey: ["charges", input.bankCode, input.accountNumber, input.amountMinor.toString()],
    queryFn: () => getCharges({ data: input }),
  });

export {
  accountLookupQueryOptions,
  accountOverviewQueryOptions,
  banksQueryOptions,
  chargesQueryOptions,
  latestMoneyInQueryOptions,
  transferQueryOptions,
  transfersByMonthQueryOptions,
  monthSummaryQueryOptions,
  sendAgainRecipientsQueryOptions,
  sendRecentRecipientsQueryOptions,
  recentTransfersQueryOptions,
};
