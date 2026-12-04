import { and, eq, gte, inArray, isNotNull, lt } from "drizzle-orm";

import { db } from "#/db/index.server";
import { reconciliations, transfers } from "#/db/schema";
import type { Reconciliation, Transfer } from "#/db/schema";

import { getCredit, getStatement, listAccounts } from "./beerus.server";
import type { StatementLine } from "./beerus.types";
import { getDayRange, toDateKey } from "./format";
import { balance, getSystemAccountIds } from "./ledger.server";
import type { Mismatch, ReconcileCredit } from "./reconcile.types";

const STATEMENT_PAGE_SIZE = 100;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const RECONCILE_FIELDS = {
  id: transfers.id,
  direction: transfers.direction,
  status: transfers.status,
  amount_minor: transfers.amount_minor,
  bank_debit_minor: transfers.bank_debit_minor,
  session_id: transfers.session_id,
};

type ReconcileTransfer = Pick<
  Transfer,
  "id" | "direction" | "status" | "amount_minor" | "bank_debit_minor" | "session_id"
>;

const isDayKey = (value: unknown): value is string =>
  typeof value === "string" && DAY_KEY_PATTERN.test(value) && !Number.isNaN(Date.parse(value));

const getYesterdayKey = (now: Date = new Date()): string =>
  toDateKey(new Date(now.getTime() - ONE_DAY_MS));

const readStatement = async (): Promise<StatementLine[]> => {
  const statement: StatementLine[] = [];
  let cursor: string | undefined;
  do {
    const page = await getStatement({ limit: STATEMENT_PAGE_SIZE, cursor });
    statement.push(...page.data);
    cursor = page.next_cursor || undefined;
  } while (cursor);
  return statement;
};

const getBankPoolBalance = async (): Promise<bigint> => {
  const pool = (await listAccounts()).find((account) => account.kind === "pool");
  if (!pool) throw new Error("Beerus returned no pool account");
  return pool.balance_minor;
};

const getLedgerPoolBalance = async (): Promise<bigint> => {
  const { pool } = await getSystemAccountIds();
  return -(await balance(pool));
};

const sumBySession = (statement: StatementLine[]): Map<string, bigint> => {
  const totals = new Map<string, bigint>();
  for (const line of statement) {
    if (!line.session_id) continue;
    totals.set(line.session_id, (totals.get(line.session_id) ?? 0n) + line.amount_minor);
  }
  return totals;
};

const getExpectedAmount = (transfer: ReconcileTransfer): bigint => {
  if (transfer.direction === "in") return transfer.amount_minor;
  if (transfer.status === "failed") return 0n;
  return -(transfer.bank_debit_minor ?? transfer.amount_minor);
};

const findCredit = async (sessionId: string): Promise<ReconcileCredit | null> => {
  try {
    const credit = await getCredit(sessionId);
    return { ...credit, amount_minor: Number(credit.amount_minor) };
  } catch (error) {
    console.error(`Couldn't fetch credit ${sessionId}`, error);
    return null;
  }
};

const matchStatementLines = async (
  dayLines: StatementLine[],
  totals: Map<string, bigint>,
): Promise<Mismatch[]> => {
  const mismatches: Mismatch[] = dayLines
    .filter((line) => !line.session_id)
    .map((line) => ({
      kind: "no_session",
      seq: line.seq,
      amount_minor: Number(line.amount_minor),
      narration: line.narration,
    }));

  const sessionIds = [...new Set(dayLines.map((line) => line.session_id).filter(Boolean))];
  if (sessionIds.length === 0) return mismatches;

  const matched = await db
    .select(RECONCILE_FIELDS)
    .from(transfers)
    .where(inArray(transfers.session_id, sessionIds));
  const bySession = new Map(matched.map((transfer) => [transfer.session_id, transfer]));

  for (const sessionId of sessionIds) {
    const actual = totals.get(sessionId) ?? 0n;
    const transfer = bySession.get(sessionId);

    if (transfer) {
      const expected = getExpectedAmount(transfer);
      if (expected !== actual) {
        mismatches.push({
          kind: "amount_mismatch",
          session_id: sessionId,
          transfer_id: transfer.id,
          expected_minor: Number(expected),
          actual_minor: Number(actual),
        });
      }
      continue;
    }

    if (actual > 0n) {
      mismatches.push({
        kind: "missing_in_ledger",
        session_id: sessionId,
        amount_minor: Number(actual),
        credit: await findCredit(sessionId),
      });
    }
    if (actual < 0n) {
      mismatches.push({
        kind: "unknown_debit",
        session_id: sessionId,
        amount_minor: Number(actual),
      });
    }
  }
  return mismatches;
};

const findMissingOnStatement = async (
  day: string,
  totals: Map<string, bigint>,
): Promise<Mismatch[]> => {
  const { start, end } = getDayRange(day);
  const dayTransfers = await db
    .select(RECONCILE_FIELDS)
    .from(transfers)
    .where(
      and(
        eq(transfers.status, "succeeded"),
        isNotNull(transfers.session_id),
        gte(transfers.created_at, start),
        lt(transfers.created_at, end),
      ),
    );

  return dayTransfers.flatMap((transfer): Mismatch[] =>
    transfer.session_id && !totals.has(transfer.session_id)
      ? [
          {
            kind: "missing_on_statement",
            session_id: transfer.session_id,
            transfer_id: transfer.id,
            expected_minor: Number(getExpectedAmount(transfer)),
          },
        ]
      : [],
  );
};

const getInFlight = async (totals: Map<string, bigint>): Promise<bigint> => {
  const pending = await db
    .select({ session_id: transfers.session_id, bank_debit_minor: transfers.bank_debit_minor })
    .from(transfers)
    .where(
      and(
        eq(transfers.direction, "out"),
        eq(transfers.status, "pending"),
        isNotNull(transfers.session_id),
      ),
    );

  return pending
    .filter((transfer) => transfer.session_id && totals.has(transfer.session_id))
    .reduce((sum, transfer) => sum + (transfer.bank_debit_minor ?? 0n), 0n);
};

const reconcile = async (day: string): Promise<Reconciliation> => {
  const [statement, bankBalance, ledgerBalance] = await Promise.all([
    readStatement(),
    getBankPoolBalance(),
    getLedgerPoolBalance(),
  ]);
  const totals = sumBySession(statement);
  const dayLines = statement.filter((line) => line.value_date === day);

  const mismatches = [
    ...(await matchStatementLines(dayLines, totals)),
    ...(await findMissingOnStatement(day, totals)),
  ];
  const inFlight = await getInFlight(totals);
  const difference = bankBalance - (ledgerBalance - inFlight);

  const values = {
    day,
    ran_at: new Date(),
    bank_balance_minor: bankBalance,
    ledger_balance_minor: ledgerBalance,
    in_flight_minor: inFlight,
    difference_minor: difference,
    status: difference === 0n && mismatches.length === 0 ? ("ok" as const) : ("mismatch" as const),
    mismatches,
  };
  const [saved] = await db
    .insert(reconciliations)
    .values(values)
    .onConflictDoUpdate({ target: reconciliations.day, set: values })
    .returning();
  if (!saved) throw new Error(`Couldn't save the reconciliation for ${day}`);
  return saved;
};

export { getYesterdayKey, isDayKey, reconcile };
