import { Button } from "@heroui/react";
import { ShareNetworkIcon } from "@phosphor-icons/react";
import { useSyncExternalStore } from "react";

import { useCopyToClipboard } from "#/hooks/useCopyToClipboard";
import type { AccountOverview } from "#/lib/types";

const formatAccountDetails = (account: AccountOverview, accountName: string): string =>
  [
    `Account name: ${accountName}`,
    `Account number: ${account.account_number}`,
    `Bank: ${account.bank_name}`,
  ].join("\n");

const subscribeToNothing = (): (() => void) => () => undefined;

type AddMoneyActionsProps = {
  account: AccountOverview;
  accountName: string;
};

const AddMoneyActions = ({ account, accountName }: AddMoneyActionsProps) => {
  const { isCopied, copy } = useCopyToClipboard();
  const canShare = useSyncExternalStore(
    subscribeToNothing,
    () => "share" in navigator,
    () => false,
  );
  const details = formatAccountDetails(account, accountName);

  const share = (): void => {
    navigator.share({ title: "My account details", text: details }).catch(() => undefined);
  };

  return (
    <div className={`grid gap-2 ${canShare ? "grid-cols-2" : "grid-cols-1"}`}>
      <Button fullWidth size="lg" onPress={() => copy(details)}>
        {isCopied ? "Details copied" : "Copy details"}
      </Button>
      {canShare && (
        <Button fullWidth size="lg" variant="outline" onPress={share}>
          <ShareNetworkIcon size={18} aria-hidden />
          Share
        </Button>
      )}
    </div>
  );
};

export default AddMoneyActions;
