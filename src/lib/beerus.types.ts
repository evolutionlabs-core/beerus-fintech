type BeerusConfig = {
  url: string;
  key: string;
  bankName: string;
  bankCode: string;
};

type ListResponse<T> = { data: T[] };

type BeerusBusiness = {
  id: string;
  name: string;
  pool_nuban: string;
  webhook_url: string;
  status: string;
  created_at: string;
};

type BeerusAccount = {
  account_number: string;
  name: string;
  kind: string;
  status: string;
  currency: string;
  balance_minor: bigint;
};

type BeerusBank = {
  code: string;
  name: string;
};

type NameEnquiry = {
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_name: string;
};

type TransferRequest = {
  bank_code: string;
  account_number: string;
  amount_minor: bigint;
  narration: string;
};

type TransferOutcome = "success" | "pending" | "failed" | "reversed";

type TransferResult = {
  kind: "internal" | "nip";
  from_bank: string;
  from: string;
  to_bank: string;
  to: string;
  to_name: string;
  session_id: string;
  status: TransferOutcome;
  response_code: string;
  amount_minor: bigint;
  fee_minor: bigint;
  vat_minor: bigint;
  stamp_duty_minor: bigint;
  total_debit_minor: bigint;
  sender_balance_after_minor: bigint;
  at: string;
};

type TransferQuote = Omit<TransferResult, "session_id" | "status" | "response_code"> & {
  status: "";
  response_code: "";
};

type TransferLookup = {
  reference: string;
  kind: TransferResult["kind"];
  session_id: string;
  status: TransferOutcome;
  response_code?: string;
};

type VirtualAccount = {
  customer_ref: string;
  account_number: string;
  account_name: string;
  status: string;
  created_at: string;
};

type StatementLine = {
  seq: number;
  amount_minor: bigint;
  balance_after_minor: bigint;
  posted_at: string;
  value_date: string;
  narration: string;
  session_id: string;
  account_number?: string;
  customer_ref?: string;
};

type StatementPage = {
  data: StatementLine[];
  next_cursor?: string;
};

type Credit = {
  event: "transfer.credited";
  session_id: string;
  account_number: string;
  customer_ref: string;
  amount_minor: bigint;
  narration: string;
  from: {
    name: string;
    account_number: string;
    bank_code: string;
    bank_name: string;
  };
  credited_at: string;
};

type BeerusErrorBody = {
  error: { code: string; message: string; request_id: string };
  response_code?: string;
  session_id?: string;
};

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  headers?: Record<string, string>;
};

export type {
  BeerusAccount,
  BeerusBank,
  BeerusBusiness,
  BeerusConfig,
  BeerusErrorBody,
  Credit,
  ListResponse,
  NameEnquiry,
  RequestOptions,
  StatementLine,
  StatementPage,
  TransferLookup,
  TransferOutcome,
  TransferQuote,
  TransferRequest,
  TransferResult,
  VirtualAccount,
};
