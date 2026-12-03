import { eq } from "drizzle-orm";
import { getCookie, setCookie } from "@tanstack/react-start/server";

import { db } from "#/db/index.server";
import { customers, type Customer } from "#/db/schema";

const CUSTOMER_COOKIE = "customer_id";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

const setCurrentCustomer = (customerId: string): void => {
  setCookie(CUSTOMER_COOKIE, customerId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
  });
};

const getCurrentCustomer = async (): Promise<Customer | null> => {
  const customerId = getCookie(CUSTOMER_COOKIE);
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

export { getCurrentCustomer, requireCustomer, setCurrentCustomer };
