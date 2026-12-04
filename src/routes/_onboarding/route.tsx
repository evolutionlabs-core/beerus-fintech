import { Outlet, createFileRoute } from "@tanstack/react-router";

import BeerusBrand from "#/components/brand/BeerusBrand";

const OnboardingLayout = () => (
  <div className="flex min-h-dvh flex-col items-center gap-8 bg-bf-surface-muted px-4 py-10 md:py-18">
    <BeerusBrand />
    <main className="flex w-full max-w-115 flex-col gap-6 rounded-bf-lg bg-bf-surface px-5 pt-9 pb-7 md:px-7">
      <Outlet />
    </main>
  </div>
);

export const Route = createFileRoute("/_onboarding")({
  component: OnboardingLayout,
});
