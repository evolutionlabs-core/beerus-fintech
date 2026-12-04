import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";

import { db } from "#/db/index.server";
import { customers, type Customer } from "#/db/schema";

import { PIN_PATTERN } from "./pin";
import { checkPin, pinErrorMessage } from "./pin.server";
import { isAccountNumber } from "./send";
import { clearCurrentCustomer, getCurrentCustomer, setCurrentCustomer } from "./session.server";

type LogInInput = {
  accountNumber: string;
  pin: string;
};

const WRONG_DETAILS = "Wrong account number or PIN.";

const validateLogIn = (input: LogInInput): LogInInput => {
  const accountNumber = input.accountNumber.trim();
  if (!isAccountNumber(accountNumber)) throw new Error("Enter your 10-digit account number.");
  if (!PIN_PATTERN.test(input.pin)) throw new Error("Enter your 4-digit PIN.");
  return { accountNumber, pin: input.pin };
};

const getSession = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ customer: Customer | null }> => ({
    customer: await getCurrentCustomer(),
  }),
);

const logIn = createServerFn({ method: "POST" })
  .validator(validateLogIn)
  .handler(async ({ data }): Promise<void> => {
    const [customer] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.account_number, data.accountNumber));
    if (!customer) throw new Error(WRONG_DETAILS);

    const pin = await checkPin(customer.id, data.pin);
    if (!pin.ok) throw new Error(pin.attemptsLeft === 0 ? pinErrorMessage(pin) : WRONG_DETAILS);
    setCurrentCustomer(customer.id);
  });

const logOut = createServerFn({ method: "POST" }).handler(async (): Promise<void> => {
  clearCurrentCustomer();
});

export { getSession, logIn, logOut };
