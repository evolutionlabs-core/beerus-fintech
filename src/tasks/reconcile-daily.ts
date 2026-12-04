import { defineTask } from "nitro/task";

import { getYesterdayKey, isDayKey, reconcile } from "#/lib/reconcile.server";

export default defineTask({
  meta: {
    name: "reconcile:daily",
    description:
      "Compare the ledger pool with the bank's pool statement (yesterday, or ?day=YYYY-MM-DD)",
  },
  async run({ payload }) {
    const day = payload.day ?? getYesterdayKey();
    if (!isDayKey(day)) throw new Error("day must be a date like 2026-12-03");

    const run = await reconcile(day);
    return {
      result: {
        day: run.day,
        status: run.status,
        bank_balance_minor: Number(run.bank_balance_minor),
        ledger_balance_minor: Number(run.ledger_balance_minor),
        in_flight_minor: Number(run.in_flight_minor),
        difference_minor: Number(run.difference_minor),
        mismatches: run.mismatches,
      },
    };
  },
});
