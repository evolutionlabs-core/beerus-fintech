import { ComboBox, Input, Label, ListBox } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";

import { banksQueryOptions } from "#/lib/queries";
import { getInitials } from "#/lib/user";

type BankComboBoxProps = {
  value: string | null;
  onChange: (bankName: string | null) => void;
};

const BankComboBox = ({ value, onChange }: BankComboBoxProps) => {
  const { data: banks = [], isPending } = useQuery(banksQueryOptions);

  return (
    <ComboBox
      selectedKey={value}
      onSelectionChange={(key) => onChange(typeof key === "string" ? key : null)}
      className="flex flex-col gap-2"
    >
      <Label className="text-bf-label text-bf-ink">Bank</Label>
      <ComboBox.InputGroup className="h-12">
        <Input
          placeholder={isPending ? "Loading banks…" : "Choose bank"}
          className="text-bf-body"
        />
        <ComboBox.Trigger />
      </ComboBox.InputGroup>
      <ComboBox.Popover>
        <ListBox
          renderEmptyState={() => (
            <p className="p-3 text-bf-label font-normal text-bf-ink-muted">No bank matches</p>
          )}
        >
          {banks.map((bank) => (
            <ListBox.Item key={bank.code} id={bank.name} textValue={bank.name} className="gap-3">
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
