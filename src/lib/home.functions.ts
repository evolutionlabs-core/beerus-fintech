import { and, desc, eq, gte, sql } from "drizzle-orm";
import { createServerFn } from "@tanstack/react-start";

import { db } from "#/db/index.server";
import { accounts, transfers } from "#/db/schema";

import { getBankCode, getBankName } from "./beerus.server";
import { toMonthKey } from "./format";
import { requireCustomer } from "./session.server";
import type { AccountOverview, MonthSummary, Recipient, TransferListItem } from "./types";

const LAGOS_UTC_OFFSET = "+01:00";

const validateLimit = (limit: number): number => {
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new Error("Invalid limit");
  return limit;
};

const getAccountOverview = createServerFn({ method: "GET" }).handler(
  async (): Promise<AccountOverview> => {
    const customer = await requireCustomer();
    const [account] = await db
      .select({ balance_minor: accounts.balance_minor })
      .from(accounts)
      .where(eq(accounts.customer_id, customer.id));
    if (!account) throw new Error("Your account wasn't found.");

    return {
      name: customer.name,
      account_number: customer.account_number,
      balance_minor: account.balance_minor,
      bank_code: getBankCode(),
      bank_name: getBankName(),
    };
  },
);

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

const getRecentTransfers = createServerFn({ method: "GET" })
  .validator(validateLimit)
  .handler(async ({ data: limit }): Promise<TransferListItem[]> => {
    const customer = await requireCustomer();
    return db
      .select(TRANSFER_LIST_FIELDS)
      .from(transfers)
      .where(eq(transfers.customer_id, customer.id))
      .orderBy(desc(transfers.created_at))
      .limit(limit);
  });

const getLatestMoneyIn = createServerFn({ method: "GET" }).handler(
  async (): Promise<TransferListItem | null> => {
    const customer = await requireCustomer();
    const [transfer] = await db
      .select(TRANSFER_LIST_FIELDS)
      .from(transfers)
      .where(
        and(
          eq(transfers.customer_id, customer.id),
          eq(transfers.direction, "in"),
          eq(transfers.status, "succeeded"),
        ),
      )
      .orderBy(desc(transfers.created_at))
      .limit(1);
    return transfer ?? null;
  },
);

const getMonthSummary = createServerFn({ method: "GET" }).handler(
  async (): Promise<MonthSummary> => {
    const customer = await requireCustomer();
    const month = toMonthKey(new Date());
    const monthStart = new Date(`${month}-01T00:00:00${LAGOS_UTC_OFFSET}`);

    const [totals] = await db
      .select({
        money_in_minor:
          sql`coalesce(sum(${transfers.amount_minor}) filter (where ${transfers.direction} = 'in'), 0)::bigint`.mapWith(
            BigInt,
          ),
        money_out_minor:
          sql`coalesce(sum(${transfers.amount_minor}) filter (where ${transfers.direction} = 'out'), 0)::bigint`.mapWith(
            BigInt,
          ),
        charges_minor:
          sql`coalesce(sum(${transfers.fee_minor} + ${transfers.stamp_duty_minor}), 0)::bigint`.mapWith(
            BigInt,
          ),
      })
      .from(transfers)
      .where(
        and(
          eq(transfers.customer_id, customer.id),
          eq(transfers.status, "succeeded"),
          gte(transfers.created_at, monthStart),
        ),
      );

    return {
      month,
      money_in_minor: totals?.money_in_minor ?? 0n,
      money_out_minor: totals?.money_out_minor ?? 0n,
      charges_minor: totals?.charges_minor ?? 0n,
    };
  },
);

const getRecentRecipients = createServerFn({ method: "GET" })
  .validator(validateLimit)
  .handler(async ({ data: limit }): Promise<Recipient[]> => {
    const customer = await requireCustomer();
    const latest = db
      .selectDistinctOn([transfers.counterparty_account_number, transfers.counterparty_bank_code], {
        counterparty_name: transfers.counterparty_name,
        counterparty_account_number: transfers.counterparty_account_number,
        counterparty_bank_code: transfers.counterparty_bank_code,
        counterparty_bank_name: transfers.counterparty_bank_name,
        created_at: transfers.created_at,
      })
      .from(transfers)
      .where(and(eq(transfers.customer_id, customer.id), eq(transfers.direction, "out")))
      .orderBy(
        transfers.counterparty_account_number,
        transfers.counterparty_bank_code,
        desc(transfers.created_at),
      )
      .as("latest");

    return db
      .select({
        counterparty_name: latest.counterparty_name,
        counterparty_account_number: latest.counterparty_account_number,
        counterparty_bank_code: latest.counterparty_bank_code,
        counterparty_bank_name: latest.counterparty_bank_name,
      })
      .from(latest)
      .orderBy(desc(latest.created_at))
      .limit(limit);
  });

export {
  getAccountOverview,
  getLatestMoneyIn,
  getMonthSummary,
  getRecentRecipients,
  getRecentTransfers,
};
