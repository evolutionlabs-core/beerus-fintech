import BeerusBrand from "#/components/brand/BeerusBrand";
import { formatDateTime, formatMonthYear } from "#/lib/format";
import type { AccountOverview } from "#/lib/types";

type StatementHeaderProps = {
  account: AccountOverview;
  month: string;
};

const StatementHeader = ({ account, month }: StatementHeaderProps) => (
  <header className="flex flex-wrap items-start justify-between gap-4 border-b border-bf-line pb-5">
    <div className="flex flex-col gap-3">
      <BeerusBrand />
      <div className="flex flex-col">
        <h1 className="text-bf-section-title text-bf-ink">Account statement</h1>
        <p className="text-bf-label font-normal text-bf-ink-muted">{formatMonthYear(month)}</p>
      </div>
    </div>
    <dl className="flex flex-col gap-0.5 text-right text-bf-label font-normal text-bf-ink-muted">
      <dt className="sr-only">Account name</dt>
      <dd className="text-bf-button text-bf-ink">{account.name}</dd>
      <dt className="sr-only">Account</dt>
      <dd className="tabular-nums">
        {account.account_number} · {account.bank_name}
      </dd>
      <dt className="sr-only">Generated</dt>
      <dd>Generated {formatDateTime(new Date())}</dd>
    </dl>
  </header>
);

export default StatementHeader;
