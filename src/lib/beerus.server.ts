import { createServerOnlyFn } from "@tanstack/react-start";

import type {
  BeerusAccount,
  BeerusBank,
  BeerusBusiness,
  BeerusConfig,
  BeerusErrorBody,
  Credit,
  ListResponse,
  NameEnquiry,
  RequestOptions,
  StatementPage,
  TransferLookup,
  TransferQuote,
  TransferRequest,
  TransferResult,
  VirtualAccount,
} from "./beerus.types";

class BeerusError extends Error {
  status: number;
  code: string;
  requestId: string;
  responseCode?: string;
  sessionId?: string;

  constructor(status: number, body: BeerusErrorBody) {
    super(body.error.message);
    this.name = "BeerusError";
    this.status = status;
    this.code = body.error.code;
    this.requestId = body.error.request_id;
    this.responseCode = body.response_code || undefined;
    this.sessionId = body.session_id || undefined;
  }
}

const getConfig = createServerOnlyFn((): BeerusConfig => {
  const { BEERUS_URL, BUSINESS_KEY, BANK_NAME, BANK_CODE } = process.env;
  if (!BEERUS_URL || !BUSINESS_KEY || !BANK_NAME || !BANK_CODE) {
    throw new Error("BEERUS_URL, BUSINESS_KEY, BANK_NAME and BANK_CODE must be defined");
  }
  return { url: BEERUS_URL, key: BUSINESS_KEY, bankName: BANK_NAME, bankCode: BANK_CODE };
});

const REQUEST_TIMEOUT_MS = 30_000;

const parseMinor = (key: string, value: unknown): unknown =>
  key.endsWith("_minor") && typeof value === "number" ? BigInt(value) : value;

const serializeMinor = (_key: string, value: unknown): unknown =>
  typeof value === "bigint" ? Number(value) : value;

const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const { url, key } = getConfig();
  const response = await fetch(`${url}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body, serializeMinor),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const text = await response.text();
  const body: unknown = text ? JSON.parse(text, parseMinor) : undefined;
  if (!response.ok) throw new BeerusError(response.status, body as BeerusErrorBody);
  return body as T;
};

const getBankName = (): string => getConfig().bankName;

const getBankCode = (): string => getConfig().bankCode;

const getBusiness = (): Promise<BeerusBusiness> => request<BeerusBusiness>("/business");

const listAccounts = async (): Promise<BeerusAccount[]> =>
  (await request<ListResponse<BeerusAccount>>("/accounts")).data;

const listBanks = async (): Promise<BeerusBank[]> =>
  (await request<ListResponse<BeerusBank>>("/banks")).data;

const nameEnquiry = (bankCode: string, accountNumber: string): Promise<NameEnquiry> => {
  const params = new URLSearchParams({ bank_code: bankCode, account_number: accountNumber });
  return request<NameEnquiry>(`/name-enquiry?${params}`);
};

const quoteTransfer = (transfer: TransferRequest): Promise<TransferQuote> =>
  request<TransferQuote>("/transfers/quote", { method: "POST", body: transfer });

const sendTransfer = (transferId: string, transfer: TransferRequest): Promise<TransferResult> =>
  request<TransferResult>("/transfers", {
    method: "POST",
    body: transfer,
    headers: { "Idempotency-Key": transferId },
  });

const getTransfer = (reference: string): Promise<TransferLookup> =>
  request<TransferLookup>(`/transfers/${encodeURIComponent(reference)}`);

const createVirtualAccount = (customerRef: string, name: string): Promise<VirtualAccount> =>
  request<VirtualAccount>("/virtual-accounts", {
    method: "POST",
    body: { customer_ref: customerRef, name },
  });

const closeVirtualAccount = async (customerRef: string): Promise<void> => {
  await request<unknown>(`/virtual-accounts/${encodeURIComponent(customerRef)}/close`, {
    method: "POST",
  });
};

const getStatement = (page: { limit?: number; cursor?: string } = {}): Promise<StatementPage> => {
  const params = new URLSearchParams();
  if (page.limit !== undefined) params.set("limit", String(page.limit));
  if (page.cursor) params.set("cursor", page.cursor);
  return request<StatementPage>(`/statement?${params}`);
};

const getCredit = (sessionId: string): Promise<Credit> =>
  request<Credit>(`/credits/${encodeURIComponent(sessionId)}`);

export {
  BeerusError,
  getBankCode,
  getBankName,
  getBusiness,
  listAccounts,
  listBanks,
  nameEnquiry,
  quoteTransfer,
  sendTransfer,
  getTransfer,
  createVirtualAccount,
  closeVirtualAccount,
  getStatement,
  getCredit,
};
