import { createServerFn } from "@tanstack/react-start";
import { and, eq, getColumns } from "drizzle-orm";

import { db } from "#/db/index.server";
import { customers, transfers, type Customer } from "#/db/schema";

import {
  BeerusError,
  getBankCode,
  getBankName,
  listBanks,
  nameEnquiry,
  quoteTransfer,
  sendTransfer,
} from "./beerus.server";
import type { TransferQuote, TransferRequest } from "./beerus.types";
import {
  getCustomerAccountId,
  getSystemAccountIds,
  InsufficientFundsError,
  post,
} from "./ledger.server";
import { NARRATION_MAX_LENGTH, isAccountNumber, isBankCode } from "./send";
import { requireCustomer } from "./session.server";
import type { TransferCharges } from "./transfers";
import type {
  Bank,
  ChargesInput,
  Recipient,
  RecipientInput,
  SendMoneyInput,
  TransferDetail,
} from "./types";

const {
  customer_id: _customerId,
  idempotency_key: _idempotencyKey,
  ...TRANSFER_DETAIL_FIELDS
} = getColumns(transfers);

const validateRecipientInput = (input: RecipientInput): RecipientInput => {
  if (!isBankCode(input.bankCode) || !isAccountNumber(input.accountNumber)) {
    throw new Error("Invalid recipient");
  }
  return input;
};

const validateChargesInput = (input: ChargesInput): ChargesInput => {
  if (typeof input.amountMinor !== "bigint" || input.amountMinor <= 0n) {
    throw new Error("Invalid amount");
  }
  validateRecipientInput(input);
  return input;
};

const validateSendMoneyInput = (input: SendMoneyInput): SendMoneyInput => {
  if (typeof input.narration !== "string" || input.narration.length > NARRATION_MAX_LENGTH) {
    throw new Error("Invalid narration");
  }
  return { ...validateChargesInput(input), narration: input.narration.trim() };
};

const toTransferRequest = (input: ChargesInput, narration = ""): TransferRequest => ({
  bank_code: input.bankCode,
  account_number: input.accountNumber,
  amount_minor: input.amountMinor,
  narration,
});

const toCharges = (quote: TransferQuote): TransferCharges => ({
  fee: quote.fee_minor + quote.vat_minor,
  stampDuty: quote.stamp_duty_minor,
  total: quote.total_debit_minor,
});

const isInApp = (bankCode: string): boolean => bankCode === getBankCode();

const findCustomerRecipient = async (accountNumber: string): Promise<Recipient | null> => {
  const [customer] = await db
    .select({ name: customers.name })
    .from(customers)
    .where(eq(customers.account_number, accountNumber));
  if (!customer) return null;
  return {
    counterparty_name: customer.name,
    counterparty_account_number: accountNumber,
    counterparty_bank_code: getBankCode(),
    counterparty_bank_name: getBankName(),
  };
};

const findRecipient = async ({
  bankCode,
  accountNumber,
}: RecipientInput): Promise<Recipient | null> => {
  if (isInApp(bankCode)) return findCustomerRecipient(accountNumber);
  try {
    const account = await nameEnquiry(bankCode, accountNumber);
    return {
      counterparty_name: account.account_name,
      counterparty_account_number: account.account_number,
      counterparty_bank_code: account.bank_code,
      counterparty_bank_name: account.bank_name,
    };
  } catch (error) {
    if (error instanceof BeerusError && error.code === "invalid_account") return null;
    throw error;
  }
};

const rethrowFriendly = (error: unknown): never => {
  if (error instanceof InsufficientFundsError) {
    throw new Error("You don't have enough money for this transfer.");
  }
  throw error;
};

const holdFunds = async (
  customerId: string,
  recipient: Recipient,
  request: TransferRequest,
  quote: TransferQuote,
): Promise<string> => {
  const charges = toCharges(quote);
  try {
    return await db.transaction(async (tx) => {
      const id = crypto.randomUUID();
      await tx.insert(transfers).values({
        ...recipient,
        id,
        customer_id: customerId,
        direction: "out",
        channel: quote.kind,
        status: "pending",
        amount_minor: request.amount_minor,
        fee_minor: charges.fee,
        stamp_duty_minor: charges.stampDuty,
        bank_debit_minor: charges.total,
        narration: request.narration,
        idempotency_key: id,
      });
      const system = await getSystemAccountIds(tx);
      await post(
        {
          idempotencyKey: `hold:${id}`,
          transferId: id,
          lines: [
            { accountId: await getCustomerAccountId(customerId, tx), amountMinor: -charges.total },
            { accountId: system.in_flight, amountMinor: charges.total },
          ],
        },
        tx,
      );
      return id;
    });
  } catch (error) {
    return rethrowFriendly(error);
  }
};

const refund = async (transferId: string, reason: string): Promise<void> => {
  await db.transaction(async (tx) => {
    const [transfer] = await tx
      .select()
      .from(transfers)
      .where(and(eq(transfers.id, transferId), eq(transfers.status, "pending")))
      .for("update");
    if (!transfer) return;

    const held = transfer.amount_minor + transfer.fee_minor + transfer.stamp_duty_minor;
    const system = await getSystemAccountIds(tx);
    await post(
      {
        idempotencyKey: `refund:${transferId}`,
        transferId,
        lines: [
          { accountId: system.in_flight, amountMinor: -held },
          { accountId: await getCustomerAccountId(transfer.customer_id, tx), amountMinor: held },
        ],
      },
      tx,
    );
    await tx
      .update(transfers)
      .set({ status: "failed", failure_reason: reason, completed_at: new Date() })
      .where(eq(transfers.id, transferId));
  });
};

const submitTransfer = async (transferId: string, request: TransferRequest): Promise<void> => {
  try {
    const result = await sendTransfer(transferId, request);
    if (result.status === "failed") return refund(transferId, result.response_code);
    await db
      .update(transfers)
      .set({ session_id: result.session_id || null, bank_debit_minor: result.total_debit_minor })
      .where(and(eq(transfers.id, transferId), eq(transfers.status, "pending")));
  } catch (error) {
    if (error instanceof BeerusError && error.status < 500) {
      return refund(transferId, error.responseCode ?? error.code);
    }
    console.error(`Transfer ${transferId} stays pending until the bank's webhook`, error);
  }
};

const sendToBank = async (
  customerId: string,
  recipient: Recipient,
  input: SendMoneyInput,
): Promise<string> => {
  const request = toTransferRequest(input, input.narration);
  const quote = await quoteTransfer(request);
  const transferId = await holdFunds(customerId, recipient, request, quote);
  await submitTransfer(transferId, request);
  return transferId;
};

const sendInApp = async (
  sender: Customer,
  recipient: Recipient,
  input: SendMoneyInput,
): Promise<string> => {
  if (recipient.counterparty_account_number === sender.account_number) {
    throw new Error("You can't send money to yourself.");
  }
  try {
    return await db.transaction(async (tx) => {
      const [receiver] = await tx
        .select({ id: customers.id })
        .from(customers)
        .where(eq(customers.account_number, recipient.counterparty_account_number));
      if (!receiver) throw new Error("This account doesn't exist anymore.");

      const outId = crypto.randomUUID();
      const inId = crypto.randomUUID();
      const shared = {
        channel: "internal",
        status: "succeeded",
        amount_minor: input.amountMinor,
        narration: input.narration,
        completed_at: new Date(),
      } as const;
      await tx.insert(transfers).values([
        {
          ...shared,
          ...recipient,
          id: outId,
          customer_id: sender.id,
          direction: "out",
          idempotency_key: outId,
        },
        {
          ...shared,
          id: inId,
          customer_id: receiver.id,
          direction: "in",
          counterparty_name: sender.name,
          counterparty_account_number: sender.account_number,
          counterparty_bank_code: getBankCode(),
          counterparty_bank_name: getBankName(),
          idempotency_key: inId,
        },
      ]);
      await post(
        {
          idempotencyKey: `in-app:${outId}`,
          transferId: outId,
          lines: [
            {
              accountId: await getCustomerAccountId(sender.id, tx),
              amountMinor: -input.amountMinor,
            },
            {
              accountId: await getCustomerAccountId(receiver.id, tx),
              amountMinor: input.amountMinor,
            },
          ],
        },
        tx,
      );
      return outId;
    });
  } catch (error) {
    return rethrowFriendly(error);
  }
};

const getBanks = createServerFn({ method: "GET" }).handler(async (): Promise<Bank[]> => {
  await requireCustomer();
  const ownBankCode = getBankCode();
  return (await listBanks()).filter((bank) => bank.code !== ownBankCode);
});

const lookupRecipient = createServerFn({ method: "GET" })
  .validator(validateRecipientInput)
  .handler(async ({ data }): Promise<Recipient | null> => {
    await requireCustomer();
    return findRecipient(data);
  });

const getCharges = createServerFn({ method: "GET" })
  .validator(validateChargesInput)
  .handler(async ({ data }): Promise<TransferCharges> => {
    await requireCustomer();
    if (isInApp(data.bankCode)) return { fee: 0n, stampDuty: 0n, total: data.amountMinor };
    return toCharges(await quoteTransfer(toTransferRequest(data)));
  });

const sendMoney = createServerFn({ method: "POST" })
  .validator(validateSendMoneyInput)
  .handler(async ({ data }): Promise<TransferDetail> => {
    const customer = await requireCustomer();
    const recipient = await findRecipient(data);
    if (!recipient) throw new Error("This account doesn't exist anymore.");

    const transferId = isInApp(data.bankCode)
      ? await sendInApp(customer, recipient, data)
      : await sendToBank(customer.id, recipient, data);

    const [transfer] = await db
      .select(TRANSFER_DETAIL_FIELDS)
      .from(transfers)
      .where(eq(transfers.id, transferId));
    if (!transfer) throw new Error(`Transfer ${transferId} not found`);
    if (transfer.status === "failed") {
      throw new Error("The bank declined this transfer. Your money is back in your balance.");
    }
    return transfer;
  });

export { getBanks, getCharges, lookupRecipient, sendMoney };
