import { ListBox, SearchField, Select } from "@heroui/react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { formatMonthYear } from "#/lib/format";

type TransactionsToolbarProps = {
  query: string;
  month: string;
  months: string[];
  onQueryChange: (query: string) => void;
  onMonthChange: (month: string) => void;
};

const TransactionsToolbar = ({
  query,
  month,
  months,
  onQueryChange,
  onMonthChange,
}: TransactionsToolbarProps) => (
  <div className="flex flex-wrap items-center gap-3">
    <SearchField
      aria-label="Search transactions"
      value={query}
      onChange={onQueryChange}
      className="min-w-0 flex-[999_1_320px]"
    >
      <SearchField.Group>
        <MagnifyingGlassIcon size={16} aria-hidden className="ms-3 shrink-0 text-bf-ink-muted" />
        <SearchField.Input placeholder="Search by name, narration or amount" />
        <SearchField.ClearButton />
      </SearchField.Group>
    </SearchField>

    <Select
      aria-label="Month"
      value={month}
      onChange={(key) => {
        if (typeof key === "string") onMonthChange(key);
      }}
      className="min-w-0 flex-[1_1_200px]"
    >
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {months.map((monthKey) => (
            <ListBox.Item key={monthKey} id={monthKey} textValue={formatMonthYear(monthKey)}>
              {formatMonthYear(monthKey)}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  </div>
);

export default TransactionsToolbar;
