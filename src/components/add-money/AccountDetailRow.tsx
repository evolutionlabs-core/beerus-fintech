import type { ReactNode } from "react";

type AccountDetailRowProps = {
  label: string;
  children: ReactNode;
  valueClassName?: string;
  action?: ReactNode;
};

const AccountDetailRow = ({
  label,
  children,
  valueClassName = "text-bf-amount",
  action,
}: AccountDetailRowProps) => (
  <div className="flex items-center justify-between gap-4 border-b border-bf-line py-4 last:border-b-0">
    <div className="flex min-w-0 flex-col">
      <dt className="text-bf-meta text-bf-ink-muted">{label}</dt>
      <dd className={`text-bf-ink ${valueClassName}`}>{children}</dd>
    </div>
    {action}
  </div>
);

export default AccountDetailRow;
