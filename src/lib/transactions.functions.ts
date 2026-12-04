import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm";

import { db } from "#/db/index.server";
import { entries, lines, transfers } from "#/db/schema";

import { getMonthRange, isMonthKey } from "./format";
import { getCustomerAccountId } from "./ledger.server";
import { requireCustomer } from "./session.server";
import { checkTransfer } from "./stuck-transfers.server";
import { TRANSFER_DETAIL_FIELDS, TRANSFER_LIST_FIELDS, toBigInt } from "./transfers.server";
import type { Statement, TransferDetail, TransferListItem } from "./types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const validateMonth = (month: string): string => {
  if (!isMonthKey(month)) throw new Error("Invalid month");
  return month;
};

const validateTransferId = (id: string): string => {
  if (typeof id !== "string") throw new Error("Invalid transfer id");
  return id;
};

const getBalanceBefore = async (accountId: string, before: Date): Promise<bigint> => {
  const [row] = await db
    .select({
      balance: sql`coalesce(sum(${lines.amount_minor}), 0)::bigint`.mapWith(toBigInt),
    })
    .from(lines)
    .innerJoin(entries, eq(entries.id, lines.entry_id))
    .where(and(eq(lines.account_id, accountId), lt(entries.posted_at, before)));
  return row?.balance ?? 0n;
};

const getTransfersByMonth = createServerFn({ method: "GET" })
  .validator(validateMonth)
  .handler(async ({ data: month }): Promise<TransferListItem[]> => {
    const customer = await requireCustomer();
    const { start, end } = getMonthRange(month);
    return db
      .select(TRANSFER_LIST_FIELDS)
      .from(transfers)
      .where(
        and(
          eq(transfers.customer_id, customer.id),
          gte(transfers.created_at, start),
          lt(transfers.created_at, end),
        ),
      )
      .orderBy(desc(transfers.created_at));
  });

const findTransferDetail = async (
  customerId: string,
  id: string,
): Promise<TransferDetail | null> => {
  if (!UUID_PATTERN.test(id)) return null;
  const [transfer] = await db
    .select(TRANSFER_DETAIL_FIELDS)
    .from(transfers)
    .where(and(eq(transfers.id, id), eq(transfers.customer_id, customerId)));
  return transfer ?? null;
};

const getTransferById = createServerFn({ method: "GET" })
  .validator(validateTransferId)
  .handler(async ({ data: id }): Promise<TransferDetail | null> => {
    const customer = await requireCustomer();
    return findTransferDetail(customer.id, id);
  });

const refreshTransfer = createServerFn({ method: "POST" })
  .validator(validateTransferId)
  .handler(async ({ data: id }): Promise<TransferDetail | null> => {
    const customer = await requireCustomer();
    const transfer = await findTransferDetail(customer.id, id);
    if (transfer?.direction !== "out" || transfer.status !== "pending") return transfer;

    try {
      await checkTransfer(transfer);
    } catch (error) {
      console.error(`Couldn't check transfer ${id}`, error);
      throw new Error("We couldn't reach the bank. Try again in a moment.");
    }
    return findTransferDetail(customer.id, id);
  });

const refreshPendingTransfers = createServerFn({ method: "POST" }).handler(
  async (): Promise<void> => {
    const customer = await requireCustomer();
    const pending = await db
      .select({ id: transfers.id, created_at: transfers.created_at })
      .from(transfers)
      .where(
        and(
          eq(transfers.customer_id, customer.id),
          eq(transfers.direction, "out"),
          eq(transfers.status, "pending"),
        ),
      );

    for (const transfer of pending) {
      try {
        await checkTransfer(transfer);
      } catch (error) {
        console.error(`Couldn't check transfer ${transfer.id}`, error);
      }
    }
  },
);

const getStatement = createServerFn({ method: "GET" })
  .validator(validateMonth)
  .handler(async ({ data: month }): Promise<Statement> => {
    const customer = await requireCustomer();
    const { start, end } = getMonthRange(month);
    const accountId = await getCustomerAccountId(customer.id);

    const [openingBalance, closingBalance, monthTransfers] = await Promise.all([
      getBalanceBefore(accountId, start),
      getBalanceBefore(accountId, end),
      db
        .select(TRANSFER_DETAIL_FIELDS)
        .from(transfers)
        .where(
          and(
            eq(transfers.customer_id, customer.id),
            gte(transfers.created_at, start),
            lt(transfers.created_at, end),
          ),
        )
        .orderBy(transfers.created_at),
    ]);

    return {
      month,
      opening_balance_minor: openingBalance,
      closing_balance_minor: closingBalance,
      transfers: monthTransfers,
    };
  });

export {
  getStatement,
  getTransferById,
  getTransfersByMonth,
  refreshPendingTransfers,
  refreshTransfer,
};
