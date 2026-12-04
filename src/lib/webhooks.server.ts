import { createPublicKey, verify, type KeyObject } from "node:crypto";

import { and, eq, inArray } from "drizzle-orm";

import { db } from "#/db/index.server";
import { accounts, customers, transfers, type Transfer } from "#/db/schema";

import { getBankName, getCredit } from "./beerus.server";
import { post, type LineInput, type Transaction } from "./ledger.server";

type CreditedEvent = {
  event: "transfer.credited";
  session_id: string;
  account_number: string;
  amount_minor: number;
};

type FinishedEvent = {
  event: "transfer.succeeded" | "transfer.failed";
  reference: string;
  session_id: string;
  finished_at: string;
  response_code: string;
};

type WebhookEvent = CreditedEvent | FinishedEvent;

type SystemAccountKind = "pool" | "in_flight" | "fees" | "stamp_duty" | "bank_charges";

const SYSTEM_ACCOUNT_KINDS: SystemAccountKind[] = [
  "pool",
  "in_flight",
  "fees",
  "stamp_duty",
  "bank_charges",
];

const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class WebhookError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "WebhookError";
    this.status = status;
  }
}

const getPublicKey = (): KeyObject => {
  const encoded = process.env.BEERUS_WEBHOOK_PUBLIC_KEY;
  if (!encoded) throw new Error("BEERUS_WEBHOOK_PUBLIC_KEY is not defined");
  const raw = Buffer.from(encoded.replace(/^whpk_/, ""), "base64");
  return createPublicKey({
    key: Buffer.concat([ED25519_SPKI_PREFIX, raw]),
    format: "der",
    type: "spki",
  });
};

const signedByBeerus = (
  id: string,
  timestamp: string,
  signature: string,
  body: Buffer,
): boolean => {
  try {
    const sig = Buffer.from(signature.replace(/^v1a,/, ""), "base64");
    const message = Buffer.concat([Buffer.from(`${id}.${timestamp}.`), body]);
    return verify(null, message, getPublicKey(), sig);
  } catch {
    return false;
  }
};

const getSystemAccountIds = async (tx: Transaction): Promise<Record<SystemAccountKind, string>> => {
  const rows = await tx
    .select({ id: accounts.id, kind: accounts.account_kind })
    .from(accounts)
    .where(inArray(accounts.account_kind, SYSTEM_ACCOUNT_KINDS));
  const ids = Object.fromEntries(rows.map((row) => [row.kind, row.id]));
  for (const kind of SYSTEM_ACCOUNT_KINDS) {
    if (!ids[kind]) throw new Error(`System account ${kind} is missing. Run pnpm db:seed.`);
  }
  return ids as Record<SystemAccountKind, string>;
};

const getCustomerAccountId = async (tx: Transaction, customerId: string): Promise<string> => {
  const [account] = await tx
    .select({ id: accounts.id })
    .from(accounts)
    .where(eq(accounts.customer_id, customerId));
  if (!account) throw new Error(`Customer ${customerId} has no ledger account`);
  return account.id;
};

const nonZeroLines = (lines: LineInput[]): LineInput[] =>
  lines.filter((line) => line.amountMinor !== 0n);

const handleCredited = async (webhookId: string, event: CreditedEvent): Promise<void> => {
  const credit = await getCredit(event.session_id);
  if (
    credit.account_number !== event.account_number ||
    credit.amount_minor !== BigInt(event.amount_minor)
  ) {
    throw new WebhookError(422, `Credit ${event.session_id} doesn't match the bank's record`);
  }

  await db.transaction(async (tx) => {
    const [customer] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.account_number, credit.account_number));
    if (!customer) {
      throw new WebhookError(422, `No customer has account number ${credit.account_number}`);
    }

    const [transfer] = await tx
      .insert(transfers)
      .values({
        customer_id: customer.id,
        direction: "in",
        channel: credit.from.bank_name === getBankName() ? "internal" : "nip",
        status: "succeeded",
        amount_minor: credit.amount_minor,
        counterparty_name: credit.from.name,
        counterparty_account_number: credit.from.account_number,
        counterparty_bank_code: credit.from.bank_code,
        counterparty_bank_name: credit.from.bank_name,
        narration: credit.narration,
        idempotency_key: credit.session_id,
        session_id: credit.session_id,
        completed_at: new Date(credit.credited_at),
      })
      .onConflictDoNothing({ target: transfers.idempotency_key })
      .returning({ id: transfers.id });
    if (!transfer) return;

    const system = await getSystemAccountIds(tx);
    const customerAccountId = await getCustomerAccountId(tx, customer.id);
    await post(
      {
        idempotencyKey: webhookId,
        transferId: transfer.id,
        lines: [
          { accountId: customerAccountId, amountMinor: credit.amount_minor },
          { accountId: system.pool, amountMinor: -credit.amount_minor },
        ],
      },
      tx,
    );
  });
};

const findPendingSend = async (tx: Transaction, reference: string): Promise<Transfer | null> => {
  if (!UUID_PATTERN.test(reference)) {
    throw new WebhookError(422, `No transfer has reference ${reference}`);
  }
  const [transfer] = await tx
    .select()
    .from(transfers)
    .where(and(eq(transfers.id, reference), eq(transfers.direction, "out")))
    .for("update");
  if (!transfer) throw new WebhookError(422, `No transfer has reference ${reference}`);
  return transfer.status === "pending" ? transfer : null;
};

const getSettleLines = (
  transfer: Transfer,
  system: Record<SystemAccountKind, string>,
): LineInput[] => {
  if (transfer.bank_debit_minor === null) {
    throw new Error(`Transfer ${transfer.id} has no bank_debit_minor to settle with`);
  }
  const held = transfer.amount_minor + transfer.fee_minor + transfer.stamp_duty_minor;
  const bankCharges = transfer.bank_debit_minor - transfer.amount_minor;
  return nonZeroLines([
    { accountId: system.in_flight, amountMinor: -held },
    { accountId: system.pool, amountMinor: transfer.bank_debit_minor },
    { accountId: system.fees, amountMinor: transfer.fee_minor },
    { accountId: system.stamp_duty, amountMinor: transfer.stamp_duty_minor },
    { accountId: system.bank_charges, amountMinor: -bankCharges },
  ]);
};

const handleFinished = async (webhookId: string, event: FinishedEvent): Promise<void> => {
  await db.transaction(async (tx) => {
    const transfer = await findPendingSend(tx, event.reference);
    if (!transfer) return;

    const system = await getSystemAccountIds(tx);
    const isSuccess = event.event === "transfer.succeeded";
    const held = transfer.amount_minor + transfer.fee_minor + transfer.stamp_duty_minor;
    const lines = isSuccess
      ? getSettleLines(transfer, system)
      : [
          { accountId: system.in_flight, amountMinor: -held },
          {
            accountId: await getCustomerAccountId(tx, transfer.customer_id),
            amountMinor: held,
          },
        ];

    await post({ idempotencyKey: webhookId, transferId: transfer.id, lines }, tx);
    await tx
      .update(transfers)
      .set({
        status: isSuccess ? "succeeded" : "failed",
        session_id: event.session_id || transfer.session_id,
        failure_reason: isSuccess ? null : event.response_code,
        completed_at: new Date(event.finished_at),
      })
      .where(eq(transfers.id, transfer.id));
  });
};

const handleWebhook = async (webhookId: string, event: WebhookEvent): Promise<void> => {
  switch (event.event) {
    case "transfer.credited":
      return handleCredited(webhookId, event);
    case "transfer.succeeded":
    case "transfer.failed":
      return handleFinished(webhookId, event);
    default:
      throw new WebhookError(422, "Unknown webhook event");
  }
};

export { WebhookError, handleWebhook, signedByBeerus };
export type { WebhookEvent };
