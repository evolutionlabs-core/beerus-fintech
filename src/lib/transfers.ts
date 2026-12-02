import { formatShortDate, formatTime, toDateKey } from "./format";
import type { TransferListItem } from "./types";

type TransferDayGroup = {
  key: string;
  label: string;
  transfers: TransferListItem[];
};

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const getDayLabel = (date: Date, now: Date): string => {
  const key = toDateKey(date);
  if (key === toDateKey(now)) return "Today";
  if (key === toDateKey(new Date(now.getTime() - ONE_DAY_MS))) return "Yesterday";
  return formatShortDate(date);
};

const groupTransfersByDay = (
  transfers: readonly TransferListItem[],
  now: Date,
): TransferDayGroup[] => {
  const groups = new Map<string, TransferDayGroup>();

  for (const transfer of transfers) {
    const key = toDateKey(transfer.created_at);
    const group = groups.get(key) ?? {
      key,
      label: getDayLabel(transfer.created_at, now),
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

export { getTransferMeta, groupTransfersByDay };
export type { TransferDayGroup };
