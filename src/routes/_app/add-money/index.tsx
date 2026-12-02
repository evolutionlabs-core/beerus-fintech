import { createFileRoute } from "@tanstack/react-router";

import PageTitle from "#/components/PageTitle";

const AddMoneyPage = () => <PageTitle>Add money</PageTitle>;

export const Route = createFileRoute("/_app/add-money/")({
  head: () => ({ meta: [{ title: "Add money · Beerus" }] }),
  component: AddMoneyPage,
});
