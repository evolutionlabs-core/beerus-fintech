import { buttonVariants } from "@heroui/styles";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import type { AccountOverview, TransferDetail } from "#/lib/types";

import ShareReceiptModal from "./ShareReceiptModal";

type TransferDetailActionsProps = {
  transfer: TransferDetail;
  account: AccountOverview;
};

const TransferDetailActions = ({ transfer, account }: TransferDetailActionsProps) => (
  <div className="flex flex-wrap gap-2">
    <ShareReceiptModal transfer={transfer} account={account} />
    <Link
      to="/send/amount"
      search={{
        account: transfer.counterparty_account_number,
        bank: transfer.counterparty_bank_name,
      }}
      className={buttonVariants({ variant: "primary" })}
    >
      <ArrowUpRightIcon size={16} aria-hidden />
      {transfer.status === "failed" ? "Try again" : "Send again"}
    </Link>
  </div>
);

export default TransferDetailActions;
