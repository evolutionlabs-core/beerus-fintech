import { Button } from "@heroui/react";
import { ShareNetworkIcon } from "@phosphor-icons/react";

import { useCopyToClipboard } from "#/hooks/useCopyToClipboard";
import type { AccountOverview } from "#/lib/types";

const formatAccountDetails = (account: AccountOverview): string =>
  [
    `Account name: ${account.name}`,
    `Account number: ${account.account_number}`,
    `Bank: ${account.bank_name}`,
  ].join("\n");

type AddMoneyActionsProps = {
  account: AccountOverview;
};

const AddMoneyActions = ({ account }: AddMoneyActionsProps) => {
  const { isCopied, copy } = useCopyToClipboard();
  const details = formatAccountDetails(account);

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button fullWidth size="lg" onPress={() => copy(details)}>
        {isCopied ? "Details copied" : "Copy details"}
      </Button>
      <Button
        fullWidth
        size="lg"
        variant="outline"
        onPress={() => {
          console.log("i was cicked");
        }}
      >
        <ShareNetworkIcon size={18} aria-hidden />
        Share
      </Button>
    </div>
  );
};

export default AddMoneyActions;
