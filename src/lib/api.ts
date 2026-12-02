import { ACCOUNT, BANK_NAME, CUSTOMER, TRANSFERS } from "./data";
import { toMonthKey } from "./format";
import type {
  AccountOverview,
  MonthSummary,
  Recipient,
  TransferDetail,
  TransferListItem,
} from "./types";

const simulateLatency = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const byNewest = [...TRANSFERS].sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

const fetchAccountOverview = async (): Promise<AccountOverview> => {
  await simulateLatency(800);
  return {
    name: CUSTOMER.name,
    account_number: CUSTOMER.account_number,
    balance_minor: ACCOUNT.balance_minor,
    bank_name: BANK_NAME,
  };
};

const fetchRecentTransfers = async (limit: number): Promise<TransferListItem[]> => {
  await simulateLatency(1400);
  return byNewest.slice(0, limit);
};

const fetchMonthSummary = async (): Promise<MonthSummary> => {
  await simulateLatency(1100);
  const month = toMonthKey(new Date());
  const settled = TRANSFERS.filter(
    (transfer) => transfer.status === "succeeded" && toMonthKey(transfer.created_at) === month,
  );
  const sum = (values: bigint[]): bigint => values.reduce((total, value) => total + value, 0n);

  return {
    month,
    money_in_minor: sum(settled.filter((t) => t.direction === "in").map((t) => t.amount_minor)),
    money_out_minor: sum(settled.filter((t) => t.direction === "out").map((t) => t.amount_minor)),
    charges_minor: sum(settled.map((t) => t.fee_minor + t.stamp_duty_minor)),
  };
};

const fetchRecentRecipients = async (limit: number): Promise<Recipient[]> => {
  await simulateLatency(1700);
  const recipients = new Map<string, Recipient>();

  for (const transfer of byNewest) {
    if (transfer.direction !== "out" || recipients.has(transfer.counterparty_account_number)) {
      continue;
    }
    recipients.set(transfer.counterparty_account_number, {
      counterparty_name: transfer.counterparty_name,
      counterparty_account_number: transfer.counterparty_account_number,
      counterparty_bank_name: transfer.counterparty_bank_name,
    });
  }

  return [...recipients.values()].slice(0, limit);
};

const fetchLatestMoneyIn = async (): Promise<TransferListItem | null> => {
  await simulateLatency(1200);
  return (
    byNewest.find((transfer) => transfer.direction === "in" && transfer.status === "succeeded") ??
    null
  );
};

const fetchTransfersByMonth = async (month: string): Promise<TransferListItem[]> => {
  await simulateLatency(1300);
  return byNewest.filter((transfer) => toMonthKey(transfer.created_at) === month);
};

const fetchTransfer = async (id: string): Promise<TransferDetail | null> => {
  await simulateLatency(900);
  return TRANSFERS.find((transfer) => transfer.id === id) ?? null;
};

export {
  fetchAccountOverview,
  fetchLatestMoneyIn,
  fetchTransfer,
  fetchTransfersByMonth,
  fetchMonthSummary,
  fetchRecentRecipients,
  fetchRecentTransfers,
};
