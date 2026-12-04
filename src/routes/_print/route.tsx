import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import type { Customer } from "#/db/schema";
import { getSession } from "#/lib/session.functions";

const PrintLayout = () => (
  <div className="min-h-dvh bg-bf-surface [-webkit-print-color-adjust:exact] [color-scheme:light] [print-color-adjust:exact]">
    <main className="mx-auto flex w-full max-w-200 flex-col gap-6 px-4 py-8 md:px-8 print:max-w-none print:p-0">
      <Outlet />
    </main>
  </div>
);

export const Route = createFileRoute("/_print")({
  beforeLoad: async (): Promise<{ customer: Customer }> => {
    const { customer } = await getSession();
    if (!customer) throw redirect({ to: "/create-account", replace: true });
    return { customer };
  },
  component: PrintLayout,
});
