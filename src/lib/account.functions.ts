import { eq } from "drizzle-orm";
import { createServerFn } from "@tanstack/react-start";

import { db } from "#/db/index.server";
import { accounts, customers } from "#/db/schema";

import { createVirtualAccount, getBankName } from "./beerus.server";
import { setCurrentCustomer } from "./session.server";
import type { CreatedAccount } from "./types";

const CUSTOMER_REF_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

type CreateAccountInput = {
  customerRef: string;
  name: string;
};

const validateCreateAccount = (input: CreateAccountInput): CreateAccountInput => {
  const customerRef = input.customerRef.trim();
  const name = input.name.trim();
  if (!CUSTOMER_REF_PATTERN.test(customerRef)) {
    throw new Error("Customer ID must be 1 to 64 letters, digits, - or _.");
  }
  if (!name) throw new Error("Enter your full name.");
  return { customerRef, name };
};

const createAccount = createServerFn({ method: "POST" })
  .validator(validateCreateAccount)
  .handler(async ({ data }): Promise<CreatedAccount> => {
    const { account_number } = await createVirtualAccount(data.customerRef, data.name);

    let customerId: string;
    try {
      customerId = await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(customers)
          .values({ name: data.name, account_number })
          .onConflictDoNothing({ target: customers.account_number })
          .returning({ id: customers.id });
        if (created) {
          await tx
            .insert(accounts)
            .values({ account_kind: "customer", customer_id: created.id, balance_minor: 0n });
          return created.id;
        }
        const [existing] = await tx
          .select({ id: customers.id })
          .from(customers)
          .where(eq(customers.account_number, account_number));
        if (!existing) throw new Error(`Customer ${account_number} not found`);
        return existing.id;
      });
    } catch (error) {
      console.error("Failed to save account", error);
      throw new Error("We couldn't save your account. Please try again.");
    }

    setCurrentCustomer(customerId);
    return { name: data.name, account_number, bank_name: getBankName() };
  });

export { CUSTOMER_REF_PATTERN, createAccount };
