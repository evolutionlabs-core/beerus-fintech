import { createFileRoute } from "@tanstack/react-router";

import PageTitle from "#/components/PageTitle";

const TransactionsPage = () => <PageTitle>Transactions</PageTitle>;

export const Route = createFileRoute("/_app/transactions/")({
  head: () => ({ meta: [{ title: "Transactions · Beerus" }] }),
  component: TransactionsPage,
});
