import type { Account, Customer, Transfer } from "#/db/schema";

type AccountOverview = Pick<Customer, "name" | "account_number"> &
  Pick<Account, "balance_minor"> & { bank_name: string };

type TransferListItem = Pick<
  Transfer,
  | "id"
  | "direction"
  | "status"
  | "amount_minor"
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

export type { AccountOverview, MonthSummary, Recipient, TransferDetail, TransferListItem };
