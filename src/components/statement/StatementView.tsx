import { useSuspenseQuery } from "@tanstack/react-query";

import PrintActions from "#/components/print/PrintActions";
import { accountOverviewQueryOptions, statementQueryOptions } from "#/lib/queries";

import StatementHeader from "./StatementHeader";
import StatementSummary from "./StatementSummary";
import StatementTable from "./StatementTable";

type StatementViewProps = {
  month: string;
};

const StatementView = ({ month }: StatementViewProps) => {
  const { data: statement } = useSuspenseQuery(statementQueryOptions(month));
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);

  return (
    <>
      <PrintActions />
      <article aria-label="Account statement" className="flex flex-col gap-6">
        <StatementHeader account={account} month={month} />
        <StatementSummary statement={statement} />
        <StatementTable transfers={statement.transfers} />
      </article>
    </>
  );
};

export default StatementView;
