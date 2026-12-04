import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

const accountKindEnum = pgEnum("account_kind", [
  "customer",
  "pool",
  "in_flight",
  "fees",
  "stamp_duty",
]);

const transferDirectionEnum = pgEnum("direction", ["in", "out"]);
const transferChannelEnum = pgEnum("transfer_channel", ["nip", "internal"]);
const transferStatusEnum = pgEnum("transfer_status", ["pending", "succeeded", "failed"]);

const accounts = pgTable(
  "accounts",
  {
    id: uuid().primaryKey().defaultRandom(),
    account_kind: accountKindEnum().notNull(),
    customer_id: uuid("customer_id").references(() => customers.id),
    balance_minor: bigint({ mode: "bigint" }).notNull(),
  },
  (table) => [check("balance_minor_check", sql`${table.balance_minor} >= 0`)],
);

const customers = pgTable(
  "customers",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    account_number: varchar({ length: 10 }).unique().notNull(),
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("account_number_check", sql`${table.account_number} ~ '^[0-9]{10}$'`)],
);

const lines = pgTable(
  "lines",
  {
    id: uuid().primaryKey().defaultRandom(),
    entry_id: uuid("entry_id").references(() => entries.id),
    account_id: uuid("account_id").references(() => accounts.id),
    amount_minor: bigint({ mode: "bigint" }).notNull(),
  },
  (table) => [check("amount_minor_check", sql`${table.amount_minor} != 0`)],
);

const transfers = pgTable(
  "transfers",
  {
    id: uuid().primaryKey().defaultRandom(),
    customer_id: uuid("customer_id").references(() => customers.id),
    direction: transferDirectionEnum().notNull(),
    channel: transferChannelEnum().notNull(),
    status: transferStatusEnum().notNull(),
    amount_minor: bigint({ mode: "bigint" }).notNull(),
    fee_minor: bigint({ mode: "bigint" }).notNull(),
    stamp_duty_minor: bigint({ mode: "bigint" }).notNull(),
    counterparty_name: text().notNull(),
    counterparty_account_number: varchar({ length: 10 }).notNull(),
    counterparty_bank_code: text().notNull(),
    counterparty_bank_name: text().notNull(),
    narration: text().notNull(),
    idempotency_key: text().unique().notNull(),
    session_id: text().unique().notNull(),
    failure_reason: text(),
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    completed_at: timestamp({ withTimezone: true }),
  },
  (table) => [
    check("amount_minor_check", sql`${table.amount_minor} > 0`),
    check("account_number_check", sql`${table.counterparty_account_number} ~ '^[0-9]{10}$'`),
  ],
);

const entries = pgTable("entries", {
  id: uuid().primaryKey().defaultRandom(),
  transfer_id: uuid("transfer_id").references(() => transfers.id),
  idempotency_key: text().unique().notNull(),
  posted_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

type Account = typeof accounts.$inferSelect;
type Customer = typeof customers.$inferSelect;
type Line = typeof lines.$inferSelect;
type Transfer = typeof transfers.$inferSelect;
type Entry = typeof entries.$inferSelect;

export { accounts, customers, lines, transfers, entries };
export type { Account, Customer, Line, Transfer, Entry };
