import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import MobileNav from "#/components/navigation/MobileNav";
import Sidebar from "#/components/navigation/Sidebar";
import type { Customer } from "#/db/schema";
import { getSession } from "#/lib/session.functions";

const AppLayout = () => (
  <div className="flex min-h-dvh">
    <Sidebar />
    <div className="flex min-w-0 flex-1 flex-col">
      <main className="mx-auto w-full max-w-300 flex-1 px-4 pt-5 pb-10 md:px-6 md:pt-10 md:pb-18">
        <Outlet />
      </main>
      <MobileNav />
    </div>
  </div>
);

export const Route = createFileRoute("/_app")({
  beforeLoad: async (): Promise<{ customer: Customer }> => {
    const { customer } = await getSession();
    if (!customer) throw redirect({ to: "/create-account", replace: true });
    return { customer };
  },
  component: AppLayout,
});
