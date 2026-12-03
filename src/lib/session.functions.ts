import { createServerFn } from "@tanstack/react-start";

import type { Customer } from "#/db/schema";

import { getCurrentCustomer } from "./session.server";

const getSession = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ customer: Customer | null }> => ({
    customer: await getCurrentCustomer(),
  }),
);

export { getSession };
