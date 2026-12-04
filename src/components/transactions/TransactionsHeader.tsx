import { Skeleton } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import { DownloadSimpleIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import AsyncBoundary from "#/components/AsyncBoundary";
import PageTitle from "#/components/PageTitle";

import RefreshTransactionsButton from "./RefreshTransactionsButton";
import TransactionsAccountLine from "./TransactionsAccountLine";

type TransactionsHeaderProps = {
  month: string;
};

const TransactionsHeader = ({ month }: TransactionsHeaderProps) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div className="flex flex-col gap-1">
      <PageTitle>Transactions</PageTitle>
      <AsyncBoundary
        fallback={<Skeleton className="h-5 w-56 rounded-bf-sm" />}
        errorTitle="Couldn't load account details"
        isCompactError
      >
        <TransactionsAccountLine />
      </AsyncBoundary>
    </div>
    <div className="flex flex-wrap gap-2">
      <RefreshTransactionsButton />
      <Link
        to="/statement/$month"
        params={{ month }}
        target="_blank"
        className={buttonVariants({ variant: "outline" })}
      >
        <DownloadSimpleIcon size={16} aria-hidden />
        Download statement
      </Link>
    </div>
  </div>
);

export default TransactionsHeader;
