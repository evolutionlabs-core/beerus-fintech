import { ComboBox, Input, Label, ListBox, Spinner } from "@heroui/react";
import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";

import { banksQueryOptions } from "#/lib/queries";
import { getInitials } from "#/lib/user";

type BankComboBoxProps = {
  value: string | null;
  onChange: (bankCode: string | null) => void;
};

type BanksEmptyStateProps = {
  isPending: boolean;
  isError: boolean;
};

const BanksEmptyState = ({ isPending, isError }: BanksEmptyStateProps) => {
  if (isPending) {
    return (
      <p
        role="status"
        className="flex items-center gap-2 p-3 text-bf-label font-normal text-bf-ink-muted"
      >
        <Spinner size="sm" />
        Loading banks…
      </p>
    );
  }

  return (
    <p className="p-3 text-bf-label font-normal text-bf-ink-muted">
      {isError ? "Couldn't load banks. Refresh to try again." : "No bank matches"}
    </p>
  );
};

const BankComboBox = ({ value, onChange }: BankComboBoxProps) => {
  const { data: banks = [], isPending, isError, isFetching, refetch } = useQuery(banksQueryOptions);

  return (
    <ComboBox
      selectedKey={value}
      isDisabled={isPending}
      onSelectionChange={(key) => onChange(typeof key === "string" ? key : null)}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2">
        <Label className="text-bf-label text-bf-ink">Bank</Label>
        <button
          type="button"
          aria-label="Refresh banks"
          disabled={isFetching}
          onClick={() => refetch()}
          className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-bf-full text-bf-ink-muted transition-colors hover:text-bf-ink focus-visible:outline-2 focus-visible:outline-bf-brand-text disabled:cursor-default disabled:opacity-60"
        >
          <ArrowClockwiseIcon size={16} aria-hidden className={isFetching ? "animate-spin" : ""} />
        </button>
      </div>
      <ComboBox.InputGroup className="h-12">
        <Input
          placeholder={isPending ? "Loading banks…" : "Choose bank"}
          className="text-bf-body"
        />
        {isPending ? (
          <Spinner size="sm" aria-label="Loading banks" className="absolute end-3" />
        ) : (
          <ComboBox.Trigger />
        )}
      </ComboBox.InputGroup>
      <ComboBox.Popover>
        <ListBox
          renderEmptyState={() => <BanksEmptyState isPending={isPending} isError={isError} />}
        >
          {banks.map((bank) => (
            <ListBox.Item key={bank.code} id={bank.code} textValue={bank.name} className="gap-3">
              <span
                aria-hidden
                className="flex size-7 shrink-0 items-center justify-center rounded-bf-full bg-bf-brand-soft text-[11px] font-semibold text-bf-brand-text"
              >
                {getInitials(bank.name)}
              </span>
              {bank.name}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </ComboBox.Popover>
    </ComboBox>
  );
};

export default BankComboBox;
