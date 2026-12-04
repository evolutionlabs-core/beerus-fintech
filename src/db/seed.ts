import { drizzle } from "drizzle-orm/node-postgres";

import { accounts } from "./schema.ts";

const SYSTEM_ACCOUNT_KINDS = ["pool", "in_flight", "fees", "stamp_duty", "bank_charges"] as const;

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not defined");

const db = drizzle(url);

await db
  .insert(accounts)
  .values(SYSTEM_ACCOUNT_KINDS.map((kind) => ({ account_kind: kind, balance_minor: 0n })))
  .onConflictDoNothing();

await db.$client.end();
