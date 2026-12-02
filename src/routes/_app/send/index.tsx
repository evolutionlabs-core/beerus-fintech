import { createFileRoute } from "@tanstack/react-router";

import PageTitle from "#/components/PageTitle";

const SendPage = () => <PageTitle>Send</PageTitle>;

export const Route = createFileRoute("/_app/send/")({
  head: () => ({ meta: [{ title: "Send · Beerus" }] }),
  component: SendPage,
});
