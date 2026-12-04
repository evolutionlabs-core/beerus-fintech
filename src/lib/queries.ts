import { queryOptions } from "@tanstack/react-query";

import {
  getAccountOverview,
  getLatestMoneyIn,
  getMonthSummary,
  getPayerSeenName,
  getRecentRecipients,
  getRecentTransfers,
} from "./home.functions";
import { getBanks, getCharges, lookupRecipient } from "./send.functions";
import { getStatement, getTransferById, getTransfersByMonth } from "./transactions.functions";
import type { ChargesInput } from "./types";

const RECENT_TRANSFERS_LIMIT = 6;

const accountOverviewQueryOptions = queryOptions({
  queryKey: ["account", "overview"],
  queryFn: () => getAccountOverview(),
});

const payerSeenNameQueryOptions = queryOptions({
  queryKey: ["account", "payer-seen-name"],
  queryFn: () => getPayerSeenName(),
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
    queryFn: () => getTransfersByMonth({ data: month }),
  });

const PENDING_TRANSFER_POLL_MS = 2000;

const transferQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["transfers", "detail", id],
    queryFn: () => getTransferById({ data: id }),
    refetchInterval: (query) =>
      query.state.data?.direction === "out" && query.state.data.status === "pending"
        ? PENDING_TRANSFER_POLL_MS
        : false,
  });

const statementQueryOptions = (month: string) =>
  queryOptions({
    queryKey: ["transfers", "statement", month],
    queryFn: () => getStatement({ data: month }),
  });

const banksQueryOptions = queryOptions({
  queryKey: ["banks"],
  queryFn: () => getBanks(),
  staleTime: 5 * 60 * 1000,
});

const accountLookupQueryOptions = (bankCode: string, accountNumber: string) =>
  queryOptions({
    queryKey: ["account-lookup", bankCode, accountNumber],
    queryFn: () => lookupRecipient({ data: { bankCode, accountNumber } }),
    retry: false,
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
  payerSeenNameQueryOptions,
  sendAgainRecipientsQueryOptions,
  sendRecentRecipientsQueryOptions,
  recentTransfersQueryOptions,
  statementQueryOptions,
};
