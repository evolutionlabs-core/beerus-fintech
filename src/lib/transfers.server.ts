import { getColumns } from "drizzle-orm";

import { transfers } from "#/db/schema";

const TRANSFER_LIST_FIELDS = {
  id: transfers.id,
  direction: transfers.direction,
  status: transfers.status,
  amount_minor: transfers.amount_minor,
  fee_minor: transfers.fee_minor,
  stamp_duty_minor: transfers.stamp_duty_minor,
  counterparty_name: transfers.counterparty_name,
  counterparty_bank_name: transfers.counterparty_bank_name,
  narration: transfers.narration,
  created_at: transfers.created_at,
};

const {
  customer_id: _customerId,
  idempotency_key: _idempotencyKey,
  ...TRANSFER_DETAIL_FIELDS
} = getColumns(transfers);

const toBigInt = (value: unknown): bigint => BigInt(String(value));

export { TRANSFER_DETAIL_FIELDS, TRANSFER_LIST_FIELDS, toBigInt };
