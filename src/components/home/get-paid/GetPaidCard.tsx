import { Button } from "@heroui/react";
import { useSuspenseQuery } from "@tanstack/react-query";

import { useCopyToClipboard } from "#/hooks/useCopyToClipboard";
import { accountOverviewQueryOptions } from "#/lib/queries";

const GetPaidCard = () => {
  const { data: account } = useSuspenseQuery(accountOverviewQueryOptions);
  const { isCopied, copy } = useCopyToClipboard();
  const details = [
    { label: "Account number", value: account.account_number, isNumber: true },
    { label: "Name", value: account.name, isNumber: false },
    { label: "Bank", value: account.bank_name, isNumber: false },
  ];

  const copyDetails = (): void =>
    copy(details.map(({ label, value }) => `${label}: ${value}`).join("\n"));

  return (
    <section
      aria-labelledby="get-paid-heading"
      className="flex flex-col gap-4 rounded-bf-lg bg-bf-surface-muted p-6"
    >
      <h2 id="get-paid-heading" className="text-bf-section-title text-bf-ink">
        Get paid
      </h2>
      <dl className="flex flex-col gap-3 text-bf-label">
        {details.map(({ label, value, isNumber }) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="font-normal text-bf-ink-muted">{label}</dt>
            <dd className={`text-bf-ink ${isNumber ? "tabular-nums" : ""}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" fullWidth onPress={copyDetails} className="h-10 bg-bf-surface">
        {isCopied ? "Details copied" : "Copy details"}
      </Button>
    </section>
  );
};

export default GetPaidCard;
