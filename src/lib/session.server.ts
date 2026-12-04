import { createHmac, timingSafeEqual } from "node:crypto";

import { eq } from "drizzle-orm";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

import { db } from "#/db/index.server";
import { customers, type Customer } from "#/db/schema";

const CUSTOMER_COOKIE = "customer_id";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
const MIN_SECRET_LENGTH = 32;

const getSecret = (): string => {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`SESSION_SECRET must be at least ${MIN_SECRET_LENGTH} characters`);
  }
  return secret;
};

const sign = (customerId: string): string =>
  createHmac("sha256", getSecret()).update(customerId).digest("base64url");

const readSignedId = (cookie: string): string | null => {
  const dot = cookie.lastIndexOf(".");
  if (dot < 1) return null;
  const customerId = cookie.slice(0, dot);
  const actual = Buffer.from(cookie.slice(dot + 1));
  const expected = Buffer.from(sign(customerId));
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  return customerId;
};

const setCurrentCustomer = (customerId: string): void => {
  setCookie(CUSTOMER_COOKIE, `${customerId}.${sign(customerId)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
  });
};

const clearCurrentCustomer = (): void => {
  deleteCookie(CUSTOMER_COOKIE, { path: "/" });
};

const getCurrentCustomer = async (): Promise<Customer | null> => {
  const cookie = getCookie(CUSTOMER_COOKIE);
  const customerId = cookie ? readSignedId(cookie) : null;
  if (!customerId) return null;
  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, customerId))
    .catch(() => []);
  return customer ?? null;
};

const requireCustomer = async (): Promise<Customer> => {
  const customer = await getCurrentCustomer();
  if (!customer) throw new Error("You're not signed in.");
  return customer;
};

export { clearCurrentCustomer, getCurrentCustomer, requireCustomer, setCurrentCustomer };
