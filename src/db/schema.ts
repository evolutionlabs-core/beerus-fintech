import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Starter table so drizzle-kit has something to generate — replace with the real domain model.
const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  name: text(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// derive types from the single source of truth instead of hand-writing them.
type User = typeof users.$inferSelect;
type NewUser = typeof users.$inferInsert;

export { users };
export type { User, NewUser };
