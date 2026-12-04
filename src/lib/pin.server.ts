import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

import { eq } from "drizzle-orm";

import { db } from "#/db/index.server";
import { customers } from "#/db/schema";

import { MAX_PIN_FAILURES, PIN_LOCK_MINUTES, type PinCheck } from "./pin";

const scryptAsync = promisify(scrypt) as (
  pin: string,
  salt: Buffer,
  length: number,
) => Promise<Buffer>;

const SALT_BYTES = 16;
const KEY_BYTES = 32;

const hashPin = async (pin: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES);
  const key = await scryptAsync(pin, salt, KEY_BYTES);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
};

const pinMatches = async (pin: string, hash: string): Promise<boolean> => {
  const [salt, key] = hash.split(":");
  if (!salt || !key) return false;
  const expected = Buffer.from(key, "hex");
  const actual = await scryptAsync(pin, Buffer.from(salt, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
};

const checkPin = (customerId: string, pin: string): Promise<PinCheck> =>
  db.transaction(async (tx) => {
    const [customer] = await tx
      .select({
        pin_hash: customers.pin_hash,
        pin_failures: customers.pin_failures,
        pin_locked_until: customers.pin_locked_until,
      })
      .from(customers)
      .where(eq(customers.id, customerId))
      .for("update");
    if (!customer) throw new Error(`Customer ${customerId} not found`);

    const now = new Date();
    if (customer.pin_locked_until && customer.pin_locked_until > now) {
      return { ok: false, attemptsLeft: 0 };
    }

    if (await pinMatches(pin, customer.pin_hash)) {
      await tx
        .update(customers)
        .set({ pin_failures: 0, pin_locked_until: null })
        .where(eq(customers.id, customerId));
      return { ok: true };
    }

    const failures = customer.pin_failures + 1;
    const isLocked = failures >= MAX_PIN_FAILURES;
    await tx
      .update(customers)
      .set({
        pin_failures: isLocked ? 0 : failures,
        pin_locked_until: isLocked ? new Date(now.getTime() + PIN_LOCK_MINUTES * 60_000) : null,
      })
      .where(eq(customers.id, customerId));
    return { ok: false, attemptsLeft: isLocked ? 0 : MAX_PIN_FAILURES - failures };
  });

const pinErrorMessage = (check: PinCheck): string =>
  !check.ok && check.attemptsLeft === 0
    ? `Your PIN is locked. Try again in ${PIN_LOCK_MINUTES} minutes.`
    : "Wrong PIN.";

export { checkPin, hashPin, pinErrorMessage };
