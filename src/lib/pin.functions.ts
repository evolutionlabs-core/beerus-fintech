import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";

import { db } from "#/db/index.server";
import { customers } from "#/db/schema";

import { PIN_PATTERN, type PinCheck } from "./pin";
import { checkPin, hashPin, pinErrorMessage } from "./pin.server";
import { requireCustomer } from "./session.server";

const validatePin = (input: { pin: string }): { pin: string } => {
  if (typeof input.pin !== "string" || !PIN_PATTERN.test(input.pin)) {
    throw new Error("Enter your 4-digit PIN.");
  }
  return input;
};

const verifyPin = createServerFn({ method: "POST" })
  .validator(validatePin)
  .handler(async ({ data }): Promise<PinCheck> => {
    const customer = await requireCustomer();
    return checkPin(customer.id, data.pin);
  });

type ChangePinInput = { currentPin: string; newPin: string };

const validateChangePin = (input: ChangePinInput): ChangePinInput => {
  validatePin({ pin: input.currentPin });
  if (typeof input.newPin !== "string" || !PIN_PATTERN.test(input.newPin)) {
    throw new Error("Use exactly 4 digits for your new PIN.");
  }
  if (input.newPin === input.currentPin) {
    throw new Error("Your new PIN must be different from your current PIN.");
  }
  return input;
};

const changePin = createServerFn({ method: "POST" })
  .validator(validateChangePin)
  .handler(async ({ data }): Promise<void> => {
    const customer = await requireCustomer();
    const check = await checkPin(customer.id, data.currentPin);
    if (!check.ok) throw new Error(pinErrorMessage(check));
    await db
      .update(customers)
      .set({ pin_hash: await hashPin(data.newPin) })
      .where(eq(customers.id, customer.id));
  });

export { changePin, verifyPin };
