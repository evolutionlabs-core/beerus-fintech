type SummaryTileProps = {
  label: string;
  value: string;
  valueClassName?: string;
};

const SummaryTile = ({ label, value, valueClassName = "text-bf-ink" }: SummaryTileProps) => (
  <div className="flex flex-col gap-0.5 rounded-bf-md bg-bf-surface-muted px-6 py-4">
    <dt className="text-bf-meta text-bf-ink-muted">{label}</dt>
    <dd className={`text-xl font-medium tabular-nums ${valueClassName}`}>{value}</dd>
  </div>
);

export default SummaryTile;
