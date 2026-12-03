import {
  ACCOUNT,
  ACCOUNT_DIRECTORY,
  BANK_NAME,
  BANKS,
  TRANSFER_PIN,
  TRANSFERS,
  toTransfer,
} from "./data";
import { toMonthKey } from "./format";
import { calculateCharges } from "./transfers";
import type { Bank, NewTransfer, Recipient, TransferDetail, TransferListItem } from "./types";

const simulateLatency = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const getTransfersByNewest = (): TransferDetail[] =>
  [...TRANSFERS].sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

const fetchLatestMoneyIn = async (): Promise<TransferListItem | null> => {
  await simulateLatency(1200);
  return (
    getTransfersByNewest().find(
      (transfer) => transfer.direction === "in" && transfer.status === "succeeded",
    ) ?? null
  );
};

const fetchTransfersByMonth = async (month: string): Promise<TransferListItem[]> => {
  await simulateLatency(1300);
  return getTransfersByNewest().filter((transfer) => toMonthKey(transfer.created_at) === month);
};

const fetchTransfer = async (id: string): Promise<TransferDetail | null> => {
  await simulateLatency(900);
  return TRANSFERS.find((transfer) => transfer.id === id) ?? null;
};

const fetchBanks = async (): Promise<Bank[]> => {
  await simulateLatency(500);
  return BANKS;
};

const lookupAccount = async (
  bankName: string,
  accountNumber: string,
): Promise<Recipient | null> => {
  await simulateLatency(900);
  const name = ACCOUNT_DIRECTORY[bankName]?.[accountNumber];
  if (!name) return null;
  return {
    counterparty_name: name,
    counterparty_account_number: accountNumber,
    counterparty_bank_name: bankName,
  };
};

const verifyPin = async (pin: string): Promise<boolean> => {
  await simulateLatency(400);
  return pin === TRANSFER_PIN;
};

const createTransfer = async ({
  recipient,
  amount_minor,
  narration,
}: NewTransfer): Promise<TransferDetail> => {
  await simulateLatency(1200);
  const { total } = calculateCharges(amount_minor, recipient.counterparty_bank_name === BANK_NAME);
  if (total > ACCOUNT.balance_minor) throw new Error("Insufficient balance");

  const transfer = toTransfer({
    ...recipient,
    id: crypto.randomUUID(),
    direction: "out",
    status: "succeeded",
    narration,
    amount: Number(amount_minor) / 100,
    createdAt: new Date(),
  });

  TRANSFERS.push(transfer);
  ACCOUNT.balance_minor -= total;
  return transfer;
};

export {
  createTransfer,
  fetchBanks,
  lookupAccount,
  verifyPin,
  fetchLatestMoneyIn,
  fetchTransfer,
  fetchTransfersByMonth,
};
