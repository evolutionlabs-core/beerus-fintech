import { asc, eq, inArray } from "drizzle-orm";

import { db, type Database } from "#/db/index.server";
import { accounts, entries, lines, type Entry } from "#/db/schema";

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

type LineInput = {
  accountId: string;
  amountMinor: bigint;
};

type EntryInput = {
  idempotencyKey: string;
  transferId?: string;
  lines: LineInput[];
};

type SystemAccountKind = "pool" | "in_flight" | "fees" | "stamp_duty" | "bank_charges";

const SYSTEM_ACCOUNT_KINDS: SystemAccountKind[] = [
  "pool",
  "in_flight",
  "fees",
  "stamp_duty",
  "bank_charges",
];

class InsufficientFundsError extends Error {
  accountId: string;

  constructor(accountId: string) {
    super(`Account ${accountId} has insufficient funds`);
    this.name = "InsufficientFundsError";
    this.accountId = accountId;
  }
}

const assertBalanced = (entryLines: LineInput[]): void => {
  if (entryLines.length === 0) throw new Error("An entry needs at least one line");
  if (entryLines.some((line) => line.amountMinor === 0n)) {
    throw new Error("A line amount cannot be 0");
  }
  const total = entryLines.reduce((sum, line) => sum + line.amountMinor, 0n);
  if (total !== 0n) throw new Error(`Entry lines sum to ${total}, not 0`);
};

const sumByAccount = (entryLines: LineInput[]): Map<string, bigint> => {
  const deltas = new Map<string, bigint>();
  for (const { accountId, amountMinor } of entryLines) {
    deltas.set(accountId, (deltas.get(accountId) ?? 0n) + amountMinor);
  }
  return deltas;
};

const findEntry = async (tx: Transaction, idempotencyKey: string): Promise<Entry> => {
  const [entry] = await tx
    .select()
    .from(entries)
    .where(eq(entries.idempotency_key, idempotencyKey));
  if (!entry) throw new Error(`Entry ${idempotencyKey} not found`);
  return entry;
};

const post = (entry: EntryInput, executor: Database | Transaction = db): Promise<Entry> => {
  assertBalanced(entry.lines);

  return executor.transaction(async (tx) => {
    const [created] = await tx
      .insert(entries)
      .values({ idempotency_key: entry.idempotencyKey, transfer_id: entry.transferId })
      .onConflictDoNothing({ target: entries.idempotency_key })
      .returning();
    if (!created) return findEntry(tx, entry.idempotencyKey);

    const deltas = sumByAccount(entry.lines);
    const locked = await tx
      .select({
        id: accounts.id,
        kind: accounts.account_kind,
        balance: accounts.balance_minor,
      })
      .from(accounts)
      .where(inArray(accounts.id, [...deltas.keys()]))
      .orderBy(asc(accounts.id))
      .for("update");
    if (locked.length !== deltas.size) throw new Error("Entry references an unknown account");

    for (const account of locked) {
      const next = account.balance + (deltas.get(account.id) ?? 0n);
      if (account.kind === "customer" && next < 0n) throw new InsufficientFundsError(account.id);
    }

    await tx.insert(lines).values(
      entry.lines.map((line) => ({
        entry_id: created.id,
        account_id: line.accountId,
        amount_minor: line.amountMinor,
      })),
    );

    for (const account of locked) {
      await tx
        .update(accounts)
        .set({ balance_minor: account.balance + (deltas.get(account.id) ?? 0n) })
        .where(eq(accounts.id, account.id));
    }

    return created;
  });
};

const balance = async (accountId: string): Promise<bigint> => {
  const [account] = await db
    .select({ balance: accounts.balance_minor })
    .from(accounts)
    .where(eq(accounts.id, accountId));
  if (!account) throw new Error(`Account ${accountId} not found`);
  return account.balance;
};

const getSystemAccountIds = async (
  executor: Database | Transaction = db,
): Promise<Record<SystemAccountKind, string>> => {
  const rows = await executor
    .select({ id: accounts.id, kind: accounts.account_kind })
    .from(accounts)
    .where(inArray(accounts.account_kind, SYSTEM_ACCOUNT_KINDS));
  const ids = Object.fromEntries(rows.map((row) => [row.kind, row.id]));
  for (const kind of SYSTEM_ACCOUNT_KINDS) {
    if (!ids[kind]) throw new Error(`System account ${kind} is missing. Run pnpm db:seed.`);
  }
  return ids as Record<SystemAccountKind, string>;
};

const getCustomerAccountId = async (
  customerId: string,
  executor: Database | Transaction = db,
): Promise<string> => {
  const [account] = await executor
    .select({ id: accounts.id })
    .from(accounts)
    .where(eq(accounts.customer_id, customerId));
  if (!account) throw new Error(`Customer ${customerId} has no ledger account`);
  return account.id;
};

export { post, balance, getCustomerAccountId, getSystemAccountIds, InsufficientFundsError };
export type { EntryInput, LineInput, SystemAccountKind, Transaction };
