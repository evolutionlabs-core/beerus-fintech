import { TRANSFER_PIN, TRANSFERS } from "./data";
import { toMonthKey } from "./format";
import type { TransferDetail, TransferListItem } from "./types";

const simulateLatency = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const getTransfersByNewest = (): TransferDetail[] =>
  [...TRANSFERS].sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

const fetchTransfersByMonth = async (month: string): Promise<TransferListItem[]> => {
  await simulateLatency(1300);
  return getTransfersByNewest().filter((transfer) => toMonthKey(transfer.created_at) === month);
};

const fetchTransfer = async (id: string): Promise<TransferDetail | null> => {
  await simulateLatency(900);
  return TRANSFERS.find((transfer) => transfer.id === id) ?? null;
};

const verifyPin = async (pin: string): Promise<boolean> => {
  await simulateLatency(400);
  return pin === TRANSFER_PIN;
};

export { verifyPin, fetchTransfer, fetchTransfersByMonth };
