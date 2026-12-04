import { createPublicKey, verify, type KeyObject } from "node:crypto";

import { eq } from "drizzle-orm";

import { db } from "#/db/index.server";
import { customers, transfers } from "#/db/schema";

import { getBankName, getCredit } from "./beerus.server";
import { getCustomerAccountId, getSystemAccountIds, post } from "./ledger.server";
import { laterFailureReason, refundTransfer, settleTransfer } from "./settlement.server";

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

const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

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
    const customerAccountId = await getCustomerAccountId(customer.id, tx);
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

const handleFinished = async (webhookId: string, event: FinishedEvent): Promise<void> => {
  const outcome = {
    idempotencyKey: webhookId,
    finishedAt: new Date(event.finished_at),
    sessionId: event.session_id,
  };
  const result =
    event.event === "transfer.succeeded"
      ? await settleTransfer(event.reference, outcome)
      : await refundTransfer(event.reference, laterFailureReason(event.response_code), outcome);
  if (result === "not-found") {
    throw new WebhookError(422, `No transfer has reference ${event.reference}`);
  }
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
