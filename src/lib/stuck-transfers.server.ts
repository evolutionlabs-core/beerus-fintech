import { and, eq, lt } from "drizzle-orm";

import { db } from "#/db/index.server";
import { transfers } from "#/db/schema";

import { BeerusError, getTransfer } from "./beerus.server";
import type { TransferLookup } from "./beerus.types";
import { laterFailureReason, refundTransfer, settleTransfer } from "./settlement.server";

const STUCK_AFTER_MS = 2 * 60 * 1000;

type PendingSend = {
  id: string;
  created_at: Date;
};

const lookUpTransfer = async (transferId: string): Promise<TransferLookup | null> => {
  try {
    return await getTransfer(transferId);
  } catch (error) {
    if (error instanceof BeerusError && error.status === 404) return null;
    throw error;
  }
};

const checkTransfer = async ({ id, created_at }: PendingSend): Promise<void> => {
  const lookup = await lookUpTransfer(id);
  const finishedAt = new Date();

  if (!lookup) {
    if (Date.now() - created_at.getTime() < STUCK_AFTER_MS) return;
    await refundTransfer(id, "not_received", { idempotencyKey: `refund:${id}`, finishedAt });
    return;
  }

  const outcome = { finishedAt, sessionId: lookup.session_id || null };
  if (lookup.status === "success") {
    await settleTransfer(id, { ...outcome, idempotencyKey: `settle:${id}` });
  }
  if (lookup.status === "failed") {
    await refundTransfer(id, laterFailureReason(lookup.response_code || "failed"), {
      ...outcome,
      idempotencyKey: `refund:${id}`,
    });
  }
};

const checkStuckTransfers = async (): Promise<number> => {
  const stuck = await db
    .select({ id: transfers.id, created_at: transfers.created_at })
    .from(transfers)
    .where(
      and(
        eq(transfers.direction, "out"),
        eq(transfers.status, "pending"),
        lt(transfers.created_at, new Date(Date.now() - STUCK_AFTER_MS)),
      ),
    );

  for (const transfer of stuck) {
    try {
      await checkTransfer(transfer);
    } catch (error) {
      console.error(`Couldn't check transfer ${transfer.id}`, error);
    }
  }
  return stuck.length;
};

export { checkStuckTransfers, checkTransfer };
