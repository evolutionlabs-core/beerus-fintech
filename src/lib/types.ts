import type { Account, Customer, Transfer } from "#/db/schema";

type AccountOverview = Pick<Customer, "name" | "account_number"> &
  Pick<Account, "balance_minor"> & { bank_code: string; bank_name: string };

type CreatedAccount = Omit<AccountOverview, "balance_minor" | "bank_code">;

type TransferListItem = Pick<
  Transfer,
  | "id"
  | "direction"
  | "status"
  | "amount_minor"
  | "fee_minor"
  | "stamp_duty_minor"
  | "counterparty_name"
  | "counterparty_bank_name"
  | "narration"
  | "created_at"
>;

type Recipient = Pick<
  Transfer,
  | "counterparty_name"
  | "counterparty_account_number"
  | "counterparty_bank_code"
  | "counterparty_bank_name"
>;

type MonthSummary = {
  month: string;
  money_in_minor: bigint;
  money_out_minor: bigint;
  charges_minor: bigint;
};

type TransferDetail = Omit<Transfer, "customer_id" | "idempotency_key">;

type Statement = {
  month: string;
  opening_balance_minor: bigint;
  closing_balance_minor: bigint;
  transfers: TransferDetail[];
};

type Bank = {
  code: Transfer["counterparty_bank_code"];
  name: Transfer["counterparty_bank_name"];
};

type RecipientInput = {
  bankCode: Transfer["counterparty_bank_code"];
  accountNumber: Transfer["counterparty_account_number"];
};

type ChargesInput = RecipientInput & {
  amountMinor: Transfer["amount_minor"];
};

type SendMoneyInput = ChargesInput & {
  transferId: Transfer["id"];
  narration: Transfer["narration"];
  pin: string;
};

export type {
  AccountOverview,
  Bank,
  ChargesInput,
  CreatedAccount,
  MonthSummary,
  Recipient,
  RecipientInput,
  SendMoneyInput,
  Statement,
  TransferDetail,
  TransferListItem,
};
