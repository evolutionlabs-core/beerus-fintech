import { createServerFn } from "@tanstack/react-start";
import { and, eq } from "drizzle-orm";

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
  balance,
  getCustomerAccountId,
  getSystemAccountIds,
  InsufficientFundsError,
  post,
} from "./ledger.server";
import { NARRATION_MAX_LENGTH, isAccountNumber, isBankCode } from "./send";
import { PIN_PATTERN } from "./pin";
import { checkPin, pinErrorMessage } from "./pin.server";
import { UUID_PATTERN, refundTransfer } from "./settlement.server";
import { checkTransfer } from "./stuck-transfers.server";
import { requireCustomer } from "./session.server";
import type { TransferCharges } from "./transfers";
import { TRANSFER_DETAIL_FIELDS } from "./transfers.server";
import type {
  Bank,
  ChargesInput,
  Recipient,
  RecipientInput,
  SendMoneyInput,
  TransferDetail,
} from "./types";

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
  if (typeof input.pin !== "string" || !PIN_PATTERN.test(input.pin)) {
    throw new Error("Enter your 4-digit PIN.");
  }
  if (typeof input.transferId !== "string" || !UUID_PATTERN.test(input.transferId)) {
    throw new Error("Invalid transfer ID");
  }
  return {
    ...validateChargesInput(input),
    transferId: input.transferId,
    narration: input.narration.trim(),
    pin: input.pin,
  };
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

const NO_ACCOUNT_CODES = new Set(["invalid_account", "no_record"]);

const isNoAccount = (error: unknown): boolean =>
  error instanceof BeerusError && NO_ACCOUNT_CODES.has(error.code);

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
    if (isNoAccount(error)) return null;
    throw error;
  }
};

const NOT_ENOUGH_MONEY = "You don't have enough money for this transfer.";

const rethrowFriendly = (error: unknown): never => {
  if (error instanceof InsufficientFundsError) {
    throw new Error(NOT_ENOUGH_MONEY);
  }
  throw error;
};

const holdFunds = async (
  id: string,
  customerId: string,
  recipient: Recipient,
  request: TransferRequest,
  quote: TransferQuote,
): Promise<string> => {
  const charges = toCharges(quote);
  try {
    return await db.transaction(async (tx) => {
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

const refund = async (transferId: string, reason: string, sessionId?: string): Promise<void> => {
  await refundTransfer(transferId, reason, {
    idempotencyKey: `refund:${transferId}`,
    finishedAt: new Date(),
    sessionId,
  });
};

const submitTransfer = async (transferId: string, request: TransferRequest): Promise<void> => {
  try {
    const result = await sendTransfer(transferId, request);
    if (result.status === "failed" || result.status === "reversed") {
      return refund(transferId, result.response_code, result.session_id || undefined);
    }
    await db
      .update(transfers)
      .set({ session_id: result.session_id || null, bank_debit_minor: result.total_debit_minor })
      .where(and(eq(transfers.id, transferId), eq(transfers.status, "pending")));
  } catch (error) {
    if (error instanceof BeerusError && error.status < 500) {
      return refund(transferId, error.responseCode ?? error.code, error.sessionId);
    }
    console.error(`Transfer ${transferId} got no answer from the bank, checking its status`, error);
    await checkTransfer({ id: transferId, created_at: new Date() }).catch((checkError: unknown) =>
      console.error(
        `Transfer ${transferId} stays pending for the stuck-transfer check`,
        checkError,
      ),
    );
  }
};

const quoteSend = async (request: TransferRequest): Promise<TransferQuote> => {
  try {
    return await quoteTransfer(request);
  } catch (error) {
    if (!(error instanceof BeerusError)) throw error;
    console.error("The sponsor bank refused to quote a send", {
      code: error.code,
      requestId: error.requestId,
      message: error.message,
    });
    throw new Error("We can't send this right now. Try again later.");
  }
};

const sendToBank = async (
  customerId: string,
  recipient: Recipient,
  input: SendMoneyInput,
): Promise<string> => {
  if ((await balance(await getCustomerAccountId(customerId))) < input.amountMinor) {
    throw new Error(NOT_ENOUGH_MONEY);
  }
  const request = toTransferRequest(input, input.narration);
  const quote = await quoteSend(request);
  const transferId = await holdFunds(input.transferId, customerId, recipient, request, quote);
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

      const outId = input.transferId;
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

const UNIQUE_VIOLATION = "23505";

const isDuplicate = (error: unknown): boolean => {
  const cause = error instanceof Error && error.cause ? error.cause : error;
  return (cause as { code?: unknown } | null)?.code === UNIQUE_VIOLATION;
};

const findSend = async (
  customerId: string,
  input: SendMoneyInput,
): Promise<TransferDetail | null> => {
  const [sent] = await db
    .select({ ...TRANSFER_DETAIL_FIELDS, customer_id: transfers.customer_id })
    .from(transfers)
    .where(eq(transfers.id, input.transferId));
  if (!sent) return null;
  const { customer_id: owner, ...transfer } = sent;
  if (
    owner !== customerId ||
    transfer.amount_minor !== input.amountMinor ||
    transfer.counterparty_account_number !== input.accountNumber
  ) {
    throw new Error("This transfer was already sent with other details.");
  }
  return transfer;
};

const send = async (customer: Customer, input: SendMoneyInput): Promise<TransferDetail> => {
  const sent = await findSend(customer.id, input);
  if (sent) return sent;
  const recipient = await findRecipient(input);
  if (!recipient) throw new Error("This account doesn't exist anymore.");
  try {
    if (isInApp(input.bankCode)) await sendInApp(customer, recipient, input);
    else await sendToBank(customer.id, recipient, input);
  } catch (error) {
    const raced = isDuplicate(error) ? await findSend(customer.id, input) : null;
    if (raced) return raced;
    throw error;
  }
  const transfer = await findSend(customer.id, input);
  if (!transfer) throw new Error(`Transfer ${input.transferId} not found`);
  return transfer;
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
    const pin = await checkPin(customer.id, data.pin);
    if (!pin.ok) throw new Error(pinErrorMessage(pin));
    return send(customer, data);
  });

export { getBanks, getCharges, lookupRecipient, sendMoney };
