import { and, eq } from "drizzle-orm";

import { db } from "#/db/index.server";
import { transfers, type Transfer } from "#/db/schema";

import {
  getCustomerAccountId,
  getSystemAccountIds,
  post,
  type LineInput,
  type SystemAccountKind,
  type Transaction,
} from "./ledger.server";

type FinishResult = "done" | "already-final" | "not-found";

type Outcome = {
  idempotencyKey: string;
  finishedAt: Date;
  sessionId?: string | null;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const NO_RECORD = "25";

const laterFailureReason = (responseCode: string): string =>
  responseCode === NO_RECORD ? "not_received" : responseCode;

const getHeld = (transfer: Transfer): bigint =>
  transfer.amount_minor + transfer.fee_minor + transfer.stamp_duty_minor;

const lockSend = async (tx: Transaction, transferId: string): Promise<Transfer | null> => {
  if (!UUID_PATTERN.test(transferId)) return null;
  const [transfer] = await tx
    .select()
    .from(transfers)
    .where(and(eq(transfers.id, transferId), eq(transfers.direction, "out")))
    .for("update");
  return transfer ?? null;
};

const getSettleLines = (
  transfer: Transfer,
  system: Record<SystemAccountKind, string>,
): LineInput[] => {
  if (transfer.bank_debit_minor === null) {
    throw new Error(`Transfer ${transfer.id} has no bank_debit_minor to settle with`);
  }
  const bankCharges = transfer.bank_debit_minor - transfer.amount_minor;
  return [
    { accountId: system.in_flight, amountMinor: -getHeld(transfer) },
    { accountId: system.pool, amountMinor: transfer.bank_debit_minor },
    { accountId: system.fees, amountMinor: transfer.fee_minor },
    { accountId: system.stamp_duty, amountMinor: transfer.stamp_duty_minor },
    { accountId: system.bank_charges, amountMinor: -bankCharges },
  ].filter((line) => line.amountMinor !== 0n);
};

const finishSend = (
  transferId: string,
  finish: (tx: Transaction, transfer: Transfer) => Promise<void>,
): Promise<FinishResult> =>
  db.transaction(async (tx) => {
    const transfer = await lockSend(tx, transferId);
    if (!transfer) return "not-found";
    if (transfer.status !== "pending") return "already-final";
    await finish(tx, transfer);
    return "done";
  });

const settleTransfer = (transferId: string, outcome: Outcome): Promise<FinishResult> =>
  finishSend(transferId, async (tx, transfer) => {
    const system = await getSystemAccountIds(tx);
    await post(
      {
        idempotencyKey: outcome.idempotencyKey,
        transferId,
        lines: getSettleLines(transfer, system),
      },
      tx,
    );
    await tx
      .update(transfers)
      .set({
        status: "succeeded",
        session_id: outcome.sessionId || transfer.session_id,
        completed_at: outcome.finishedAt,
      })
      .where(eq(transfers.id, transferId));
  });

const refundTransfer = (
  transferId: string,
  reason: string,
  outcome: Outcome,
): Promise<FinishResult> =>
  finishSend(transferId, async (tx, transfer) => {
    const system = await getSystemAccountIds(tx);
    const held = getHeld(transfer);
    await post(
      {
        idempotencyKey: outcome.idempotencyKey,
        transferId,
        lines: [
          { accountId: system.in_flight, amountMinor: -held },
          { accountId: await getCustomerAccountId(transfer.customer_id, tx), amountMinor: held },
        ],
      },
      tx,
    );
    await tx
      .update(transfers)
      .set({
        status: "failed",
        session_id: outcome.sessionId || transfer.session_id,
        failure_reason: reason,
        completed_at: outcome.finishedAt,
      })
      .where(eq(transfers.id, transferId));
  });

export { UUID_PATTERN, laterFailureReason, refundTransfer, settleTransfer };
export type { FinishResult, Outcome };
