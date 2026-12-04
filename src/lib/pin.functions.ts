import { createServerFn } from "@tanstack/react-start";

import { PIN_PATTERN, type PinCheck } from "./pin";
import { checkPin } from "./pin.server";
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

export { verifyPin };
