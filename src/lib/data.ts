import type { Account, Customer, Transfer } from "#/db/schema";

import { calculateCharges } from "./transfers";
import type { Bank } from "./types";

const naira = (amount: number): bigint => BigInt(Math.round(amount * 100));

const atDaysAgo = (days: number, hours: number, minutes: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

const BANK_NAME = "Bank A";

const CUSTOMER: Customer = {
  id: "0b6f6a52-5d0e-4c55-9a43-3f0e3c1a7d01",
  name: "Ada Obi",
  account_number: "0000000014",
  created_at: new Date("2026-01-12T09:00:00Z"),
};

const ACCOUNT: Account = {
  id: "5c1d2f7e-8b44-4f0a-b1f3-2a9e6c4d8e02",
  account_kind: "customer",
  customer_id: CUSTOMER.id,
  balance_minor: naira(39_939.25),
};

type StubTransfer = Pick<
  Transfer,
  | "direction"
  | "status"
  | "counterparty_name"
  | "counterparty_account_number"
  | "counterparty_bank_name"
  | "narration"
> & { id: string; amount: number; createdAt: Date };

const BANKS: Bank[] = [
  { code: "000001", name: "Bank A" },
  { code: "000002", name: "Bank B" },
  { code: "000003", name: "Bank C" },
  { code: "000004", name: "Bank D" },
  { code: "000005", name: "Bank E" },
];

const ACCOUNT_DIRECTORY: Record<string, Record<string, string>> = {
  "Bank A": { "0000000003": "Chidi Okeke", "0000000052": "Femi Adeyemi" },
  "Bank B": { "0000000011": "Tunde Bello", "0000000032": "Emeka Nwosu" },
  "Bank C": { "0000000021": "Ngozi Eze", "0000000041": "Kunle Ade" },
  "Bank D": { "0000000044": "Bola Ade" },
  "Bank E": { "0000000061": "Zainab Musa" },
};

const TRANSFER_PIN = "1234";

const getBankCode = (bankName: string): string =>
  BANKS.find((bank) => bank.name === bankName)?.code ?? "000000";

const toTransfer = ({ id, amount, createdAt, ...fields }: StubTransfer): Transfer => {
  const amountMinor = naira(amount);
  const isOutgoing = fields.direction === "out";
  const charges = calculateCharges(amountMinor, fields.counterparty_bank_name === BANK_NAME);

  return {
    ...fields,
    id,
    customer_id: CUSTOMER.id,
    channel: fields.counterparty_bank_name === BANK_NAME ? "internal" : "nip",
    amount_minor: amountMinor,
    fee_minor: isOutgoing ? charges.fee : 0n,
    stamp_duty_minor: charges.stampDuty,
    counterparty_bank_code: getBankCode(fields.counterparty_bank_name),
    idempotency_key: `idem_${id}`,
    session_id: `sess_${id}`,
    failure_reason: fields.status === "failed" ? "Recipient bank unavailable" : null,
    created_at: createdAt,
    completed_at: fields.status === "pending" ? null : createdAt,
  };
};

const STUB_TRANSFERS: StubTransfer[] = [
  {
    id: "9a7e3c10-0007-4d6b-8f00-000000000007",
    direction: "out",
    status: "failed",
    counterparty_name: "Kunle Ade",
    counterparty_account_number: "0000000041",
    counterparty_bank_name: "Bank C",
    narration: "School fees",
    amount: 5_000,
    createdAt: atDaysAgo(0, 8, 7),
  },
  {
    id: "9a7e3c10-0006-4d6b-8f00-000000000006",
    direction: "out",
    status: "succeeded",
    counterparty_name: "Tunde Bello",
    counterparty_account_number: "0000000011",
    counterparty_bank_name: "Bank B",
    narration: "Rent",
    amount: 20_000,
    createdAt: atDaysAgo(0, 11, 42),
  },
  {
    id: "9a7e3c10-0005-4d6b-8f00-000000000005",
    direction: "in",
    status: "succeeded",
    counterparty_name: "Chidi Okeke",
    counterparty_account_number: "0000000003",
    counterparty_bank_name: "Bank A",
    narration: "Refund",
    amount: 8_000,
    createdAt: atDaysAgo(1, 15, 34),
  },
  {
    id: "9a7e3c10-0004-4d6b-8f00-000000000004",
    direction: "out",
    status: "pending",
    counterparty_name: "Ngozi Eze",
    counterparty_account_number: "0000000021",
    counterparty_bank_name: "Bank C",
    narration: "Groceries",
    amount: 4_500,
    createdAt: atDaysAgo(1, 9, 15),
  },
  {
    id: "9a7e3c10-0003-4d6b-8f00-000000000003",
    direction: "in",
    status: "succeeded",
    counterparty_name: "Emeka Nwosu",
    counterparty_account_number: "0000000032",
    counterparty_bank_name: "Bank B",
    narration: "Invoice 014",
    amount: 50_000,
    createdAt: atDaysAgo(3, 16, 12),
  },
  {
    id: "9a7e3c10-0002-4d6b-8f00-000000000002",
    direction: "out",
    status: "failed",
    counterparty_name: "Bola Ade",
    counterparty_account_number: "0000000044",
    counterparty_bank_name: "Bank D",
    narration: "Electricity",
    amount: 12_000,
    createdAt: atDaysAgo(4, 10, 5),
  },
  {
    id: "9a7e3c10-0001-4d6b-8f00-000000000001",
    direction: "out",
    status: "succeeded",
    counterparty_name: "Tunde Bello",
    counterparty_account_number: "0000000011",
    counterparty_bank_name: "Bank B",
    narration: "School fees",
    amount: 15_000,
    createdAt: atDaysAgo(6, 13, 20),
  },
];

const TRANSFERS: Transfer[] = STUB_TRANSFERS.map(toTransfer);

export {
  ACCOUNT,
  ACCOUNT_DIRECTORY,
  BANK_NAME,
  BANKS,
  CUSTOMER,
  TRANSFER_PIN,
  TRANSFERS,
  naira,
  toTransfer,
};
export type { StubTransfer };
