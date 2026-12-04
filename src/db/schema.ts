import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import type { Mismatch } from "../lib/reconcile.types";

const accountKindEnum = pgEnum("account_kind", [
  "customer",
  "pool",
  "in_flight",
  "fees",
  "stamp_duty",
  "bank_charges",
]);

const transferDirectionEnum = pgEnum("direction", ["in", "out"]);
const transferChannelEnum = pgEnum("transfer_channel", ["nip", "internal"]);
const transferStatusEnum = pgEnum("transfer_status", ["pending", "succeeded", "failed"]);
const reconciliationStatusEnum = pgEnum("reconciliation_status", ["ok", "mismatch"]);

const accounts = pgTable(
  "accounts",
  {
    id: uuid().primaryKey().defaultRandom(),
    account_kind: accountKindEnum().notNull(),
    customer_id: uuid("customer_id")
      .unique()
      .references(() => customers.id),
    balance_minor: bigint({ mode: "bigint" }).notNull(),
  },
  (table) => [
    check(
      "balance_minor_check",
      sql`${table.account_kind} <> 'customer' OR ${table.balance_minor} >= 0`,
    ),
    check(
      "customer_id_check",
      sql`(${table.account_kind} = 'customer') = (${table.customer_id} IS NOT NULL)`,
    ),
    uniqueIndex("system_account_kind_idx")
      .on(table.account_kind)
      .where(sql`${table.account_kind} <> 'customer'`),
  ],
);

const customers = pgTable(
  "customers",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    account_number: varchar({ length: 10 }).unique().notNull(),
    pin_hash: text().notNull(),
    pin_failures: integer().notNull().default(0),
    pin_locked_until: timestamp({ withTimezone: true }),
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("account_number_check", sql`${table.account_number} ~ '^[0-9]{10}$'`),
    check("pin_failures_check", sql`${table.pin_failures} >= 0`),
  ],
);

const lines = pgTable(
  "lines",
  {
    id: uuid().primaryKey().defaultRandom(),
    entry_id: uuid("entry_id")
      .notNull()
      .references(() => entries.id),
    account_id: uuid("account_id")
      .notNull()
      .references(() => accounts.id),
    amount_minor: bigint({ mode: "bigint" }).notNull(),
  },
  (table) => [
    check("amount_minor_check", sql`${table.amount_minor} != 0`),
    index("lines_entry_id_idx").on(table.entry_id),
    index("lines_account_id_idx").on(table.account_id),
  ],
);

const transfers = pgTable(
  "transfers",
  {
    id: uuid().primaryKey().defaultRandom(),
    customer_id: uuid("customer_id")
      .notNull()
      .references(() => customers.id),
    direction: transferDirectionEnum().notNull(),
    channel: transferChannelEnum().notNull(),
    status: transferStatusEnum().notNull(),
    amount_minor: bigint({ mode: "bigint" }).notNull(),
    fee_minor: bigint({ mode: "bigint" }).notNull().default(0n),
    stamp_duty_minor: bigint({ mode: "bigint" }).notNull().default(0n),
    bank_debit_minor: bigint({ mode: "bigint" }),
    counterparty_name: text().notNull(),
    counterparty_account_number: varchar({ length: 10 }).notNull(),
    counterparty_bank_code: text().notNull(),
    counterparty_bank_name: text().notNull(),
    narration: text().notNull(),
    idempotency_key: text().unique().notNull(),
    session_id: text().unique(),
    failure_reason: text(),
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    completed_at: timestamp({ withTimezone: true }),
  },
  (table) => [
    check("amount_minor_check", sql`${table.amount_minor} > 0`),
    check("fee_minor_check", sql`${table.fee_minor} >= 0`),
    check("stamp_duty_minor_check", sql`${table.stamp_duty_minor} >= 0`),
    check("bank_debit_minor_check", sql`${table.bank_debit_minor} > 0`),
    check("account_number_check", sql`${table.counterparty_account_number} ~ '^[0-9]{10}$'`),
    index("transfers_customer_id_created_at_idx").on(table.customer_id, table.created_at.desc()),
    index("transfers_status_idx").on(table.status),
  ],
);

const entries = pgTable(
  "entries",
  {
    id: uuid().primaryKey().defaultRandom(),
    transfer_id: uuid("transfer_id").references(() => transfers.id),
    idempotency_key: text().unique().notNull(),
    posted_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("entries_transfer_id_idx").on(table.transfer_id)],
);

const reconciliations = pgTable("reconciliations", {
  id: uuid().primaryKey().defaultRandom(),
  day: date({ mode: "string" }).unique().notNull(),
  ran_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  bank_balance_minor: bigint({ mode: "bigint" }).notNull(),
  ledger_balance_minor: bigint({ mode: "bigint" }).notNull(),
  in_flight_minor: bigint({ mode: "bigint" }).notNull(),
  difference_minor: bigint({ mode: "bigint" }).notNull(),
  status: reconciliationStatusEnum().notNull(),
  mismatches: jsonb().$type<Mismatch[]>().notNull(),
});

type Account = typeof accounts.$inferSelect;
type Customer = typeof customers.$inferSelect;
type Line = typeof lines.$inferSelect;
type Transfer = typeof transfers.$inferSelect;
type Entry = typeof entries.$inferSelect;
type Reconciliation = typeof reconciliations.$inferSelect;

export {
  accountKindEnum,
  transferDirectionEnum,
  transferChannelEnum,
  transferStatusEnum,
  reconciliationStatusEnum,
  accounts,
  customers,
  lines,
  transfers,
  entries,
  reconciliations,
};
export type { Account, Customer, Line, Transfer, Entry, Reconciliation };
