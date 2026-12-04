import type { Statement, TransferDetail } from "./types";

type StatementTotals = {
  moneyIn: bigint;
  moneyOut: bigint;
  charges: bigint;
};

const countsTowardBalance = (transfer: TransferDetail): boolean => transfer.status !== "failed";

const getStatementTotals = ({ transfers }: Statement): StatementTotals =>
  transfers.filter(countsTowardBalance).reduce<StatementTotals>(
    (totals, transfer) =>
      transfer.direction === "in"
        ? { ...totals, moneyIn: totals.moneyIn + transfer.amount_minor }
        : {
            ...totals,
            moneyOut: totals.moneyOut + transfer.amount_minor,
            charges: totals.charges + transfer.fee_minor + transfer.stamp_duty_minor,
          },
    { moneyIn: 0n, moneyOut: 0n, charges: 0n },
  );

export { countsTowardBalance, getStatementTotals };
export type { StatementTotals };
