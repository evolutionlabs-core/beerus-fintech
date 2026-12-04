import { formatDayLabel, formatNaira, formatTime, toDateKey } from "./format";
import type { TransferDetail, TransferListItem } from "./types";

type TransferDayGroup = {
  key: string;
  label: string;
  transfers: TransferListItem[];
};

const TRANSFER_FILTERS = ["all", "in", "out", "charges", "pending", "failed"] as const;

type TransferFilter = (typeof TRANSFER_FILTERS)[number];

type TransfersSummary = {
  moneyIn: bigint;
  moneyOut: bigint;
  count: number;
};

type TransferCharges = {
  fee: bigint;
  stampDuty: bigint;
  total: bigint;
};

type ProgressStepState = "done" | "current" | "upcoming" | "failed";

type ProgressStep = {
  title: string;
  detail?: string;
  state: ProgressStepState;
};

const isTransferFilter = (value: unknown): value is TransferFilter =>
  TRANSFER_FILTERS.includes(value as TransferFilter);

const groupTransfersByDay = (
  transfers: readonly TransferListItem[],
  now: Date,
): TransferDayGroup[] => {
  const groups = new Map<string, TransferDayGroup>();

  for (const transfer of transfers) {
    const key = toDateKey(transfer.created_at);
    const group = groups.get(key) ?? {
      key,
      label: formatDayLabel(transfer.created_at, now),
      transfers: [],
    };
    group.transfers.push(transfer);
    groups.set(key, group);
  }

  return [...groups.values()];
};

const getTransferMeta = (transfer: TransferListItem): string =>
  [formatTime(transfer.created_at), transfer.counterparty_bank_name, transfer.narration]
    .filter(Boolean)
    .join(" · ");

const getChargeLabel = (transfer: TransferListItem): string | null => {
  if (transfer.direction !== "out" || transfer.status === "failed") return null;
  const hasFee = transfer.fee_minor > 0n;
  const hasStampDuty = transfer.stamp_duty_minor > 0n;
  if (hasFee && hasStampDuty) return "Transfer fee and stamp duty";
  if (hasFee) return "Transfer fee";
  if (hasStampDuty) return "Stamp duty";
  return null;
};

const matchesFilter = (transfer: TransferListItem, filter: TransferFilter): boolean => {
  if (filter === "all") return true;
  if (filter === "in" || filter === "out") return transfer.direction === filter;
  if (filter === "charges") return getChargeLabel(transfer) !== null;
  return transfer.status === filter;
};

const matchesQuery = (transfer: TransferListItem, query: string): boolean => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [
    transfer.counterparty_name,
    transfer.narration,
    transfer.counterparty_bank_name,
    formatNaira(transfer.amount_minor),
  ].some((value) => value.toLowerCase().includes(needle));
};

const filterTransfers = (
  transfers: readonly TransferListItem[],
  { filter, query }: { filter: TransferFilter; query: string },
): TransferListItem[] =>
  transfers.filter((transfer) => matchesFilter(transfer, filter) && matchesQuery(transfer, query));

const sumSettled = (
  transfers: readonly TransferListItem[],
  direction: TransferListItem["direction"],
): bigint =>
  transfers
    .filter((transfer) => transfer.status === "succeeded" && transfer.direction === direction)
    .reduce((total, transfer) => total + transfer.amount_minor, 0n);

const summarizeTransfers = (transfers: readonly TransferListItem[]): TransfersSummary => ({
  moneyIn: sumSettled(transfers, "in"),
  moneyOut: sumSettled(transfers, "out"),
  count: transfers.length,
});

const FAILURE_REASONS: Record<string, (bank: string) => string> = {
  "07": () => "The account number isn't valid",
  "25": (bank) => `${bank} couldn't find the account`,
  "51": (bank) => `${bank} declined the transfer`,
  "57": () => "The recipient's account can't receive transfers",
  "61": () => "It's above the recipient's limit",
  "91": (bank) => `${bank} didn't respond`,
  "96": (bank) => `${bank} had a system error`,
  not_received: (bank) => `${bank} never received the transfer`,
};

const getFailureReason = (transfer: TransferDetail): string => {
  const reason = transfer.failure_reason ? FAILURE_REASONS[transfer.failure_reason] : undefined;
  return reason ? reason(transfer.counterparty_bank_name) : "The transfer couldn't be completed";
};

const NO_ANSWER_REASONS = new Set(["91", "failed", "not_received"]);

const getFailedStepTitle = (transfer: TransferDetail): string => {
  const bank = transfer.counterparty_bank_name;
  const answered = transfer.failure_reason && !NO_ANSWER_REASONS.has(transfer.failure_reason);
  return answered ? `${bank} declined` : `${bank} didn't confirm`;
};

const getTotalDebited = (transfer: TransferDetail): bigint =>
  transfer.amount_minor + transfer.fee_minor + transfer.stamp_duty_minor;

const getTransferHeadline = (transfer: TransferDetail): string => {
  const name = transfer.counterparty_name;
  if (transfer.direction === "in") return `Received from ${name}`;
  if (transfer.status === "pending") return `Sending to ${name}`;
  if (transfer.status === "failed") return `Transfer to ${name}`;
  return `Sent to ${name}`;
};

const getTransferProgress = (transfer: TransferDetail): ProgressStep[] => {
  const startedAt = formatTime(transfer.created_at);
  const completedAt = transfer.completed_at ? formatTime(transfer.completed_at) : startedAt;
  const bank = transfer.counterparty_bank_name;

  if (transfer.direction === "in") {
    return [
      {
        title: `Sent by ${transfer.counterparty_name}`,
        detail: `${startedAt} · ${bank}`,
        state: "done",
      },
      {
        title: "Credited to your account",
        detail: `${completedAt} · +${formatNaira(transfer.amount_minor)}`,
        state: "done",
      },
    ];
  }

  const debited: ProgressStep = {
    title: "Debited from your account",
    detail: `${startedAt} · ${formatNaira(getTotalDebited(transfer))}`,
    state: "done",
  };

  if (transfer.status === "pending") {
    return [
      debited,
      { title: `Waiting for ${bank}`, state: "current" },
      { title: `Received by ${transfer.counterparty_name}`, state: "upcoming" },
    ];
  }

  if (transfer.status === "failed") {
    return [
      debited,
      { title: getFailedStepTitle(transfer), detail: completedAt, state: "failed" },
      {
        title: "Refunded",
        detail: `+${formatNaira(getTotalDebited(transfer))} · ${completedAt}`,
        state: "done",
      },
    ];
  }

  return [
    debited,
    {
      title: `Received by ${bank}`,
      detail: `${completedAt} · Credited to ${transfer.counterparty_name}`,
      state: "done",
    },
  ];
};

export {
  TRANSFER_FILTERS,
  filterTransfers,
  getChargeLabel,
  getFailureReason,
  getTotalDebited,
  getTransferHeadline,
  getTransferMeta,
  getTransferProgress,
  groupTransfersByDay,
  isTransferFilter,
  summarizeTransfers,
};
export type {
  ProgressStep,
  ProgressStepState,
  TransferCharges,
  TransferDayGroup,
  TransferFilter,
  TransfersSummary,
};
