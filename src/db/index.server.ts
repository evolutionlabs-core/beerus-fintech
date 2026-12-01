import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { relations } from "./relations";
import { createServerOnlyFn } from "@tanstack/react-start";

const getDbURL = createServerOnlyFn(() => {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not defined");
  return url;
});

// Reuse the pool across Vite HMR reloads in dev, otherwise every edit opens a new pool
// and Postgres eventually runs out of connections.
const globalForDb = globalThis as typeof globalThis & { __pgPool?: Pool };

const pool = globalForDb.__pgPool ?? new Pool({ connectionString: getDbURL() });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__pgPool = pool;
}

const db = drizzle({ client: pool, relations });

type Database = typeof db;

export { db };
export type { Database };
