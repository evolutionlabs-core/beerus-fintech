import { defineRelations } from "drizzle-orm";

import * as schema from "./schema";

// Drizzle v1 relational queries: declare relations here as tables are added, e.g.
// users: { accounts: r.many.accounts() }
const relations = defineRelations(schema, () => ({}));

export { relations };
