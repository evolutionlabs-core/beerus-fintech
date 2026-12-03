import { Button } from "@heroui/react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";

import { useCopyToClipboard } from "#/hooks/useCopyToClipboard";
import type { CreatedAccount } from "#/lib/types";

type AccountDetailsCardProps = {
  account: CreatedAccount;
};

const AccountDetailsCard = ({ account }: AccountDetailsCardProps) => {
  const { isCopied, copy } = useCopyToClipboard();
  const CopyStateIcon = isCopied ? CheckIcon : CopyIcon;

  return (
    <section
      aria-label="Account details"
      className="relative flex flex-col gap-4 overflow-hidden rounded-bf-lg bg-bf-brand p-6 text-bf-on-brand"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-12.5 -right-12.5 size-45 rounded-bf-full border border-bf-on-brand-muted/30"
      />

      <div className="relative flex flex-col gap-0.5">
        <span className="text-bf-meta text-bf-on-brand-muted">Account number</span>
        <div className="flex items-center justify-between gap-3">
          <span className="text-bf-balance tracking-[0.04em] tabular-nums">
            {account.account_number}
          </span>
          <Button
            size="sm"
            variant="ghost"
            onPress={() => copy(account.account_number)}
            aria-label={isCopied ? "Account number copied" : "Copy account number"}
            className="h-8 shrink-0 gap-1.5 rounded-bf-sm bg-bf-on-brand/12 px-3 text-bf-meta font-medium text-bf-on-brand hover:bg-bf-on-brand/18"
          >
            <CopyStateIcon size={14} aria-hidden />
            {isCopied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>

      <dl className="relative grid grid-cols-2 gap-3 text-bf-label font-normal">
        <div className="flex flex-col">
          <dt className="text-bf-meta text-bf-on-brand-muted">Name</dt>
          <dd className="font-medium">{account.name}</dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-bf-meta text-bf-on-brand-muted">Bank</dt>
          <dd className="font-medium">{account.bank_name}</dd>
        </div>
      </dl>
    </section>
  );
};

export default AccountDetailsCard;
