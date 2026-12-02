import { defineRelations } from "drizzle-orm";

import * as schema from "./schema";

const relations = defineRelations(schema, () => ({}));

export { relations };
