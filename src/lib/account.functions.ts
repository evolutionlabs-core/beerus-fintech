import { createServerFn } from "@tanstack/react-start";

import { db } from "#/db/index.server";
import { accounts, customers } from "#/db/schema";

import { createVirtualAccount, getBankName } from "./beerus.server";
import { PIN_PATTERN } from "./pin";
import { hashPin } from "./pin.server";
import { setCurrentCustomer } from "./session.server";
import type { CreatedAccount } from "./types";

type CreateAccountInput = {
  name: string;
  pin: string;
};

const validateCreateAccount = (input: CreateAccountInput): CreateAccountInput => {
  const name = input.name.trim();
  if (!name) throw new Error("Enter your full name.");
  if (!PIN_PATTERN.test(input.pin)) throw new Error("Choose a 4-digit PIN.");
  return { name, pin: input.pin };
};

const createAccount = createServerFn({ method: "POST" })
  .validator(validateCreateAccount)
  .handler(async ({ data }): Promise<CreatedAccount> => {
    const customerId = crypto.randomUUID();
    const { account_number } = await createVirtualAccount(customerId, data.name);
    const pinHash = await hashPin(data.pin);

    try {
      await db.transaction(async (tx) => {
        await tx
          .insert(customers)
          .values({ id: customerId, name: data.name, account_number, pin_hash: pinHash });
        await tx
          .insert(accounts)
          .values({ account_kind: "customer", customer_id: customerId, balance_minor: 0n });
      });
    } catch (error) {
      console.error("Failed to save account", error);
      throw new Error("We couldn't save your account. Please try again.");
    }

    setCurrentCustomer(customerId);
    return { name: data.name, account_number, bank_name: getBankName() };
  });

export { createAccount };
