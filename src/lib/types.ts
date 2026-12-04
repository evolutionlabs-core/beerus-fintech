import type { Account, Customer, Transfer } from "#/db/schema";

type AccountOverview = Pick<Customer, "name" | "account_number"> &
  Pick<Account, "balance_minor"> & { bank_name: string };

type CreatedAccount = Omit<AccountOverview, "balance_minor">;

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
  "counterparty_name" | "counterparty_account_number" | "counterparty_bank_name"
>;

type MonthSummary = {
  month: string;
  money_in_minor: bigint;
  money_out_minor: bigint;
  charges_minor: bigint;
};

type TransferDetail = Omit<Transfer, "customer_id" | "idempotency_key">;

type Bank = {
  code: Transfer["counterparty_bank_code"];
  name: Transfer["counterparty_bank_name"];
};

type NewTransfer = {
  recipient: Recipient;
  amount_minor: Transfer["amount_minor"];
  narration: Transfer["narration"];
};

export type {
  AccountOverview,
  Bank,
  CreatedAccount,
  MonthSummary,
  NewTransfer,
  Recipient,
  TransferDetail,
  TransferListItem,
};
