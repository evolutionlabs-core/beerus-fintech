import { createFileRoute } from "@tanstack/react-router";

import MobileHeader from "#/components/navigation/MobileHeader";
import PageTitle from "#/components/PageTitle";

const HomePage = () => (
  <div className="flex flex-col gap-5">
    <MobileHeader />
    <PageTitle>Home</PageTitle>
  </div>
);

export const Route = createFileRoute("/_app/")({
  head: () => ({ meta: [{ title: "Home · Beerus" }] }),
  component: HomePage,
});
