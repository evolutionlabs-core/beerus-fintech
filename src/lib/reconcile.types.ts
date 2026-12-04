import type { Credit } from "./beerus.types";

type ReconcileCredit = Omit<Credit, "amount_minor"> & { amount_minor: number };

type Mismatch =
  | {
      kind: "missing_in_ledger";
      session_id: string;
      amount_minor: number;
      credit: ReconcileCredit | null;
    }
  | { kind: "unknown_debit"; session_id: string; amount_minor: number }
  | {
      kind: "amount_mismatch";
      session_id: string;
      transfer_id: string;
      expected_minor: number;
      actual_minor: number;
    }
  | {
      kind: "missing_on_statement";
      session_id: string;
      transfer_id: string;
      expected_minor: number;
    }
  | { kind: "no_session"; seq: number; amount_minor: number; narration: string };

export type { Mismatch, ReconcileCredit };
