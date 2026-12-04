import { Outlet, createFileRoute } from "@tanstack/react-router";

import MobileNav from "#/components/navigation/MobileNav";
import Sidebar from "#/components/navigation/Sidebar";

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
  component: AppLayout,
});
