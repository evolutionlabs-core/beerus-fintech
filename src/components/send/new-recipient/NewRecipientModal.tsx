import { Button, Modal } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import {
  accountLookupQueryOptions,
  accountOverviewQueryOptions,
  banksQueryOptions,
} from "#/lib/queries";
import { ACCOUNT_NUMBER_LENGTH } from "#/lib/send";
import type { SendNetwork } from "#/lib/send";
import type { Recipient } from "#/lib/types";

import AccountLookupStatus from "./AccountLookupStatus";
import type { AccountLookup } from "./AccountLookupStatus";
import AccountNumberField from "./AccountNumberField";
import BankComboBox from "./BankComboBox";

type LookupInput = {
  isComplete: boolean;
  isOwnAccount: boolean;
  isFetching: boolean;
  isError: boolean;
  recipient: Recipient | null | undefined;
  bankName: string | undefined;
};

const toAccountLookup = ({
  isComplete,
  isOwnAccount,
  isFetching,
  isError,
  recipient,
  bankName,
}: LookupInput): AccountLookup => {
  if (!isComplete || !bankName) return { status: "idle" };
  if (isOwnAccount) return { status: "own-account" };
  if (isFetching) return { status: "checking" };
  if (isError) return { status: "unavailable", bankName };
  if (recipient) return { status: "found", recipient };
  return { status: "not-found", bankName };
};

type NewRecipientModalProps = {
  network: SendNetwork;
  onClose: () => void;
};

const NewRecipientModal = ({ network, onClose }: NewRecipientModalProps) => {
  const isBeerus = network === "beerus";
  const [bankCode, setBankCode] = useState<string | null>(null);
  const [accountNumber, setAccountNumber] = useState("");
  const navigate = useNavigate();
  const { data: banks = [] } = useQuery(banksQueryOptions);
  const { data: account } = useQuery(accountOverviewQueryOptions);
  const selectedBankCode = isBeerus ? (account?.bank_code ?? null) : bankCode;
  const bankName = isBeerus
    ? account?.bank_name
    : banks.find((bank) => bank.code === bankCode)?.name;

  const isComplete = selectedBankCode !== null && accountNumber.length === ACCOUNT_NUMBER_LENGTH;
  const isOwnAccount = isBeerus && accountNumber === account?.account_number;
  const {
    data: recipient,
    isFetching,
    isError,
  } = useQuery({
    ...accountLookupQueryOptions(selectedBankCode ?? "", accountNumber),
    enabled: isComplete && !isOwnAccount,
  });

  const lookup = toAccountLookup({
    isComplete,
    isOwnAccount,
    isFetching,
    isError,
    recipient,
    bankName,
  });

  const goToAmount = (): void => {
    if (lookup.status !== "found") return;
    void navigate({
      to: "/send/amount",
      search: {
        account: lookup.recipient.counterparty_account_number,
        bank: lookup.recipient.counterparty_bank_code,
      },
    });
  };

  return (
    <Modal.Backdrop isOpen onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Modal.Container>
        <Modal.Dialog className="gap-0 p-0 sm:max-w-120">
          <Modal.Header className="border-b border-bf-line px-6 py-5">
            <Modal.Heading className="text-xl font-medium text-bf-ink">
              {isBeerus ? "Send to a Beerus user" : "Send to new recipient"}
            </Modal.Heading>
          </Modal.Header>
          <Modal.CloseTrigger />
          <Modal.Body className="flex flex-col gap-5 p-6">
            {!isBeerus && <BankComboBox value={bankCode} onChange={setBankCode} />}
            <div className="flex flex-col gap-2">
              <AccountNumberField
                value={accountNumber}
                onChange={setAccountNumber}
                isInvalid={lookup.status === "not-found" || lookup.status === "own-account"}
              />
              <AccountLookupStatus lookup={lookup} />
            </div>
          </Modal.Body>
          <Modal.Footer className="border-t border-bf-line px-6 py-5">
            <Button
              size="lg"
              fullWidth
              isDisabled={lookup.status !== "found"}
              onPress={goToAmount}
              className="h-12"
            >
              Next
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};

export default NewRecipientModal;
