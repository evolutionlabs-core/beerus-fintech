import type { ReactNode } from "react";

type DetailRowProps = {
  label: string;
  children: ReactNode;
  isTotal?: boolean;
};

const DetailRow = ({ label, children, isTotal = false }: DetailRowProps) => (
  <div className="flex items-center justify-between gap-4 border-b border-bf-line py-3 last:border-b-0">
    <dt className={isTotal ? "font-medium text-bf-ink" : "text-bf-ink-muted"}>{label}</dt>
    <dd
      className={`min-w-0 text-right font-medium text-bf-ink tabular-nums ${isTotal ? "text-bf-amount" : ""}`}
    >
      {children}
    </dd>
  </div>
);

export default DetailRow;
